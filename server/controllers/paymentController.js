import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Milestone from '../models/Milestone.js';
import Transaction from '../models/Transaction.js';
import Wallet from '../models/Wallet.js';
import User from '../models/User.js';
import { getRazorpay } from '../config/razorpay.js';
import { generateInvoice } from '../utils/invoiceGenerator.js';
import { RAZORPAY_CURRENCY, commissionFor, toPaise } from '../utils/paymentUtils.js';

async function bookingForClient(bookingId, userId) {
  return Booking.findOne({ _id: bookingId, client: userId }).populate('client helper', 'name');
}

async function withTransaction(callback) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => { result = await callback(session); });
    return result;
  } finally {
    await session.endSession();
  }
}

export async function createPaymentOrder(req, res, next) {
  try {
    const booking = await bookingForClient(req.body.bookingId, req.user._id);
    if (!booking || ['cancelled', 'completed'].includes(booking.status)) {
      return res.status(404).json({ success: false, message: 'Payable booking not found' });
    }
    if (booking.paymentMethod === 'cod') {
      return res.status(400).json({ success: false, message: 'COD bookings do not use Razorpay' });
    }
    if (booking.isMilestoneBased) {
      return res.status(400).json({ success: false, message: 'Milestone bookings must be paid per milestone' });
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'This booking is already paid' });
    }
    const remainingAmount = booking.finalAmount - booking.advanceAmountPaid;
    if (remainingAmount <= 0) {
      return res.status(400).json({ success: false, message: 'This booking has no amount due' });
    }
    const amountDue = toPaise(remainingAmount);
    const order = await getRazorpay().orders.create({
      amount: amountDue,
      currency: RAZORPAY_CURRENCY,
      receipt: `booking_${booking._id}`,
      notes: { bookingId: booking._id.toString() }
    });
    booking.razorpayOrderId = order.id;
    await booking.save();
    return res.status(201).json({ success: true, order, keyId: process.env.RAZORPAY_KEY_ID, amountDue: amountDue / 100, currency: 'INR' });
  } catch (error) {
    return next(error);
  }
}

export async function verifyPayment(req, res, next) {
  try {
    const { bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    if (!bookingId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Payment verification details are incomplete' });
    }
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');
    if (!razorpaySignature || expectedSignature.length !== razorpaySignature.length || !crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(razorpaySignature))) {
      return res.status(400).json({ success: false, message: 'Payment signature verification failed' });
    }

    const booking = await bookingForClient(bookingId, req.user._id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.paymentMethod === 'cod' || booking.paymentStatus === 'paid') {
      return res.status(400).json({ success: false, message: 'This booking cannot accept another payment' });
    }
    if (booking.razorpayOrderId !== razorpayOrderId) {
      return res.status(400).json({ success: false, message: 'Payment order does not belong to this booking' });
    }
    if (await Transaction.exists({ razorpayPaymentId, type: 'escrow_hold', status: 'success' })) {
      return res.status(409).json({ success: false, message: 'This payment has already been processed' });
    }
    const order = await getRazorpay().orders.fetch(razorpayOrderId);
    const expectedAmount = Math.round((booking.finalAmount - booking.advanceAmountPaid) * 100);
    if (order.currency !== RAZORPAY_CURRENCY || order.amount !== expectedAmount || order.notes?.bookingId !== booking._id.toString()) {
      return res.status(400).json({ success: false, message: 'Payment amount or currency does not match the booking' });
    }
    const session = await mongoose.startSession();
    let transaction;
    try {
      await session.withTransaction(async () => {
        const currentBooking = await Booking.findOne({ _id: booking._id, paymentStatus: { $ne: 'paid' }, razorpayOrderId }).session(session);
        if (!currentBooking) {
          const duplicateError = new Error('This booking payment has already been processed');
          duplicateError.statusCode = 409;
          throw duplicateError;
        }
        const wallet = await Wallet.findOne({ user: booking.helper._id }).session(session);
        if (!wallet) {
          const walletError = new Error('Helper wallet is unavailable');
          walletError.statusCode = 500;
          throw walletError;
        }
        const amount = currentBooking.finalAmount - currentBooking.advanceAmountPaid;
        currentBooking.advanceAmountPaid = currentBooking.finalAmount;
        currentBooking.paymentStatus = 'paid';
        await currentBooking.save({ session });
        [transaction] = await Transaction.create([{ wallet: wallet._id, type: 'escrow_hold', amount, relatedBooking: currentBooking._id, razorpayPaymentId, status: 'success' }], { session });
        wallet.pendingBalance += amount;
        await wallet.save({ session });
      });
    } finally {
      await session.endSession();
    }
    return res.json({ success: true, transaction, booking });
  } catch (error) {
    return next(error);
  }
}

export async function releaseBookingEscrow(req, res, next) {
  try {
    const result = await withTransaction(async (session) => {
      const booking = await Booking.findOne({ _id: req.params.bookingId, client: req.user._id, status: 'completed' }).populate('client helper', 'name').session(session);
      if (!booking) { const error = new Error('Completed booking not found'); error.statusCode = 404; throw error; }
      if (await Transaction.exists({ relatedBooking: booking._id, type: 'escrow_release', status: 'success' }).session(session)) { const error = new Error('Escrow has already been released'); error.statusCode = 400; throw error; }
      const hold = await Transaction.findOne({ relatedBooking: booking._id, relatedMilestone: { $exists: false }, type: 'escrow_hold', status: 'success' }).session(session);
      if (!hold && booking.paymentMethod !== 'cod') { const error = new Error('No successful escrow payment exists'); error.statusCode = 400; throw error; }
      const wallet = await Wallet.findOne({ user: booking.helper._id }).session(session);
      if (!wallet) { const error = new Error('Helper wallet is unavailable'); error.statusCode = 500; throw error; }
      const amount = hold?.amount || booking.finalAmount;
      const commission = commissionFor(amount);
      wallet.pendingBalance = Math.max(0, wallet.pendingBalance - amount);
      wallet.balance += amount - commission;
      wallet.lifetimeEarnings += amount - commission;
      await wallet.save({ session });
      const [release] = await Transaction.create([{ wallet: wallet._id, type: 'escrow_release', amount: amount - commission, relatedBooking: booking._id, status: 'success' }], { session });
      await Transaction.create([{ wallet: wallet._id, type: 'commission', amount: commission, relatedBooking: booking._id, status: 'success' }], { session });
      return { booking, wallet, release, amount, commission };
    });
    const { booking, wallet, release, amount, commission } = result;
    release.invoiceUrl = await generateInvoice({ transactionId: release._id, clientName: booking.client.name, helperName: booking.helper.name, amount, commission });
    await release.save();
    return res.json({ success: true, transaction: release, wallet });
  } catch (error) {
    return next(error);
  }
}

export async function refundBooking(req, res, next) {
  try {
    const result = await withTransaction(async (session) => {
      const booking = await Booking.findOne({ _id: req.params.bookingId, client: req.user._id }).populate('client helper', 'name').session(session);
      if (!booking || booking.status === 'completed') { const error = new Error('Completed bookings must use the dispute process'); error.statusCode = 400; throw error; }
      const hold = await Transaction.findOne({ relatedBooking: booking._id, type: 'escrow_hold', status: 'success' }).session(session);
      if (!hold) { const error = new Error('No escrow payment is available for refund'); error.statusCode = 400; throw error; }
      if (await Transaction.exists({ relatedBooking: booking._id, type: 'refund', status: 'success' }).session(session)) { const error = new Error('This booking has already been refunded'); error.statusCode = 409; throw error; }
      const wasBeforeStart = booking.status === 'pending';
      const refundPercent = wasBeforeStart ? 98 : Number(process.env.REFUND_AFTER_START_PERCENT || 50);
      const refundAmount = hold.amount * (refundPercent / 100);
      if (hold.razorpayPaymentId) await getRazorpay().payments.refund(hold.razorpayPaymentId, { amount: toPaise(refundAmount) });
      const wallet = await Wallet.findOne({ user: booking.helper._id }).session(session);
      if (!wallet) { const error = new Error('Helper wallet is unavailable'); error.statusCode = 500; throw error; }
      wallet.pendingBalance = Math.max(0, wallet.pendingBalance - hold.amount);
      await wallet.save({ session });
      const [transaction] = await Transaction.create([{ wallet: wallet._id, type: 'refund', amount: refundAmount, relatedBooking: booking._id, status: 'success' }], { session });
      booking.paymentStatus = 'refunded';
      booking.status = 'cancelled';
      booking.cancelledBy = req.user._id;
      booking.feeAbsorbedBy = wasBeforeStart ? 'platform' : 'client';
      await booking.save({ session });
      return { transaction, refundAmount, feeAmount: hold.amount - refundAmount };
    });
    return res.json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
}

export async function fundMilestone(req, res, next) {
  try {
    const milestone = await Milestone.findById(req.params.milestoneId);
    const booking = milestone && await bookingForClient(milestone.booking, req.user._id);
    if (!milestone || !booking) return res.status(404).json({ success: false, message: 'Milestone not found' });
    if (milestone.paymentStatus === 'paid' || milestone.status === 'paid') {
      return res.status(400).json({ success: false, message: 'This milestone is already paid' });
    }
    if (milestone.amount <= 0) return res.status(400).json({ success: false, message: 'Milestone amount must be greater than zero' });
    const amount = toPaise(milestone.amount);
    const order = await getRazorpay().orders.create({ amount, currency: RAZORPAY_CURRENCY, receipt: `milestone_${milestone._id}`, notes: { milestoneId: milestone._id.toString(), bookingId: booking._id.toString() } });
    milestone.razorpayOrderId = order.id;
    await milestone.save();
    return res.status(201).json({ success: true, order, keyId: process.env.RAZORPAY_KEY_ID, amountDue: milestone.amount, currency: 'INR' });
  } catch (error) {
    return next(error);
  }
}

export async function verifyMilestonePayment(req, res, next) {
  try {
    const { milestoneId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    if (!milestoneId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({ success: false, message: 'Payment verification details are incomplete' });
    }
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpayOrderId}|${razorpayPaymentId}`).digest('hex');
    if (expectedSignature.length !== razorpaySignature.length || !crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(razorpaySignature))) {
      return res.status(400).json({ success: false, message: 'Payment signature verification failed' });
    }
    const milestone = await Milestone.findById(milestoneId);
    const booking = milestone && await bookingForClient(milestone.booking, req.user._id);
    if (!milestone || !booking) return res.status(404).json({ success: false, message: 'Milestone not found' });
    if (milestone.paymentStatus === 'paid') return res.status(409).json({ success: false, message: 'This milestone payment was already processed' });
    if (milestone.razorpayOrderId !== razorpayOrderId) return res.status(400).json({ success: false, message: 'Payment order does not belong to this milestone' });
    if (await Transaction.exists({ razorpayPaymentId, type: 'escrow_hold', status: 'success' })) return res.status(409).json({ success: false, message: 'This payment has already been processed' });
    const order = await getRazorpay().orders.fetch(razorpayOrderId);
    if (order.currency !== RAZORPAY_CURRENCY || order.amount !== toPaise(milestone.amount) || order.notes?.milestoneId !== milestone._id.toString()) {
      return res.status(400).json({ success: false, message: 'Payment amount or currency does not match the milestone' });
    }
    const result = await withTransaction(async (session) => {
      const currentMilestone = await Milestone.findOne({ _id: milestone._id, paymentStatus: { $ne: 'paid' }, razorpayOrderId }).session(session);
      if (!currentMilestone) { const error = new Error('This milestone payment was already processed'); error.statusCode = 409; throw error; }
      const wallet = await Wallet.findOne({ user: booking.helper._id }).session(session);
      if (!wallet) { const error = new Error('Helper wallet is unavailable'); error.statusCode = 500; throw error; }
      currentMilestone.paymentStatus = 'paid';
      currentMilestone.razorpayPaymentId = razorpayPaymentId;
      currentMilestone.paidAt = new Date();
      await currentMilestone.save({ session });
      const [transaction] = await Transaction.create([{ wallet: wallet._id, type: 'escrow_hold', amount: currentMilestone.amount, relatedBooking: booking._id, relatedMilestone: currentMilestone._id, razorpayPaymentId, status: 'success' }], { session });
      wallet.pendingBalance += currentMilestone.amount;
      await wallet.save({ session });
      return { milestone: currentMilestone, transaction };
    });
    return res.json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
}

export async function releaseMilestoneEscrow(req, res, next) {
  try {
    const result = await withTransaction(async (session) => {
      const milestone = await Milestone.findById(req.params.milestoneId).session(session);
      const booking = milestone && await bookingForClient(milestone.booking, req.user._id);
      if (!milestone || !booking || milestone.status !== 'approved') { const error = new Error('Approved milestone not found'); error.statusCode = 404; throw error; }
      if (await Transaction.exists({ relatedMilestone: milestone._id, type: 'escrow_release', status: 'success' }).session(session)) { const error = new Error('Milestone escrow has already been released'); error.statusCode = 409; throw error; }
      const hold = await Transaction.findOne({ relatedMilestone: milestone._id, type: 'escrow_hold', status: 'success' }).session(session);
      if (!hold) { const error = new Error('Milestone has not been paid'); error.statusCode = 400; throw error; }
      const wallet = await Wallet.findOne({ user: booking.helper._id }).session(session);
      if (!wallet) { const error = new Error('Helper wallet is unavailable'); error.statusCode = 500; throw error; }
      const commission = commissionFor(hold.amount);
      wallet.pendingBalance = Math.max(0, wallet.pendingBalance - hold.amount);
      wallet.balance += hold.amount - commission;
      wallet.lifetimeEarnings += hold.amount - commission;
      await wallet.save({ session });
      const [release] = await Transaction.create([{ wallet: wallet._id, type: 'escrow_release', amount: hold.amount - commission, relatedBooking: booking._id, relatedMilestone: milestone._id, status: 'success' }], { session });
      await Transaction.create([{ wallet: wallet._id, type: 'commission', amount: commission, relatedBooking: booking._id, relatedMilestone: milestone._id, status: 'success' }], { session });
      return { release, wallet };
    });
    return res.json({ success: true, transaction: result.release, wallet: result.wallet });
  } catch (error) {
    return next(error);
  }
}
