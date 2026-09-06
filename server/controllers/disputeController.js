import mongoose from 'mongoose';
import Dispute from '../models/Dispute.js';
import Booking from '../models/Booking.js';
import Notification from '../models/Notification.js';
import Wallet from '../models/Wallet.js';
import Transaction from '../models/Transaction.js';
import { getRazorpay } from '../config/razorpay.js';

async function applyFinancialOutcome(booking, outcome, session) {
  const hold = await Transaction.findOne({ relatedBooking: booking._id, relatedMilestone: { $exists: false }, type: 'escrow_hold', status: 'success' }).session(session);
  if (!hold) return;
  const wallet = await Wallet.findOne({ user: booking.helper }).session(session);
  if (!wallet) throw new Error('Helper wallet is unavailable');
  const releaseAmount = outcome === 'release' ? hold.amount : outcome === 'split' ? hold.amount / 2 : 0;
  const refundAmount = outcome === 'refund' ? hold.amount : outcome === 'split' ? hold.amount / 2 : 0;
  const commission = releaseAmount * (Number(process.env.PLATFORM_COMMISSION_PERCENT || 10) / 100);
  wallet.pendingBalance = Math.max(0, wallet.pendingBalance - hold.amount);
  wallet.balance += releaseAmount - commission;
  wallet.lifetimeEarnings += releaseAmount - commission;
  await wallet.save({ session });
  if (releaseAmount > 0) {
    await Transaction.create([{ wallet: wallet._id, type: 'escrow_release', amount: releaseAmount - commission, relatedBooking: booking._id, status: 'success' }], { session });
    await Transaction.create([{ wallet: wallet._id, type: 'commission', amount: commission, relatedBooking: booking._id, status: 'success' }], { session });
  }
  if (refundAmount > 0) {
    if (hold.razorpayPaymentId) await getRazorpay().payments.refund(hold.razorpayPaymentId, { amount: Math.round(refundAmount * 100) });
    await Transaction.create([{ wallet: wallet._id, type: 'refund', amount: refundAmount, relatedBooking: booking._id, status: 'success' }], { session });
    booking.paymentStatus = 'refunded';
  }
}

export async function createDispute(req, res, next) {
  try {
    const booking = await Booking.findOne({ _id: req.body.bookingId, $or: [{ client: req.user._id }, { helper: req.user._id }] });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    const dispute = await Dispute.create({ booking: booking._id, raisedBy: req.user._id, reason: req.body.reason });
    booking.status = 'disputed';
    await booking.save();
    return res.status(201).json({ success: true, dispute });
  } catch (error) {
    return next(error);
  }
}

export async function listMyDisputes(req, res, next) {
  try {
    const bookingIds = await Booking.find({ $or: [{ client: req.user._id }, { helper: req.user._id }] }).distinct('_id');
    const disputes = await Dispute.find({ booking: { $in: bookingIds } }).populate('booking raisedBy adminHandling').sort({ createdAt: -1 });
    return res.json({ success: true, disputes });
  } catch (error) {
    return next(error);
  }
}

export async function resolveDispute(req, res, next) {
  try {
    const session = await mongoose.startSession();
    let dispute;
    try {
      await session.withTransaction(async () => {
        dispute = await Dispute.findOneAndUpdate(
          { _id: req.params.disputeId, status: { $ne: 'resolved' } },
          { status: 'resolved', resolutionNotes: req.body.resolutionNotes, adminHandling: req.user._id },
          { new: true, session }
        );
        if (!dispute) { const error = new Error('Dispute not found or already resolved'); error.statusCode = 409; throw error; }
        const booking = await Booking.findById(dispute.booking).session(session);
        if (!booking) { const error = new Error('Disputed booking not found'); error.statusCode = 404; throw error; }
        await applyFinancialOutcome(booking, req.body.outcome, session);
        booking.status = req.body.outcome === 'release' ? 'completed' : 'cancelled';
        await booking.save({ session });
      });
    } finally {
      await session.endSession();
    }
    await Notification.create({ user: dispute.raisedBy, type: 'dispute_update', message: `Your dispute was resolved: ${req.body.outcome}`, relatedLink: `/bookings/${dispute.booking._id}` });
    return res.json({ success: true, dispute });
  } catch (error) {
    return next(error);
  }
}
