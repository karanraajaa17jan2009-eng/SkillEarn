import Booking from '../models/Booking.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { creditFirstCompletedReferral } from './referralController.js';

function participantFilter(userId) {
  return { $or: [{ client: userId }, { helper: userId }] };
}

export async function createDirectBooking(req, res, next) {
  try {
    const { taskId, helperId } = req.body;
    const [task, helper] = await Promise.all([
      Task.findOne({ _id: taskId, client: req.user._id, status: 'open' }),
      User.findOne({ _id: helperId, role: 'helper', isActive: true })
    ]);
    if (!task || !helper) return res.status(404).json({ success: false, message: 'Open task or Helper not found' });

    const booking = await Booking.create({
      task: task._id,
      client: req.user._id,
      helper: helper._id,
      finalAmount: task.budgetMax,
      paymentMethod: 'cod'
    });
    task.status = 'assigned';
    await task.save();
    return res.status(201).json({ success: true, booking });
  } catch (error) {
    return next(error);
  }
}

export async function listBookings(req, res, next) {
  try {
    const bookings = await Booking.find(participantFilter(req.user._id))
      .populate('task', 'title category deadline status')
      .populate('client helper', 'name profilePhotoUrl')
      .sort({ createdAt: -1 });
    return res.json({ success: true, bookings });
  } catch (error) {
    return next(error);
  }
}

export async function getBooking(req, res, next) {
  try {
    const booking = await Booking.findOne({ _id: req.params.bookingId, ...participantFilter(req.user._id) })
      .populate('task')
      .populate('client helper', 'name profilePhotoUrl');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    return res.json({ success: true, booking });
  } catch (error) {
    return next(error);
  }
}

export async function startBooking(req, res, next) {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.bookingId, helper: req.user._id, status: 'pending' },
      { status: 'active', startedAt: new Date() },
      { new: true }
    );
    if (!booking) return res.status(404).json({ success: false, message: 'Pending booking not found for this Helper' });
    await Task.findByIdAndUpdate(booking.task, { status: 'in_progress' });
    return res.json({ success: true, booking });
  } catch (error) {
    return next(error);
  }
}

export async function deliverBooking(req, res, next) {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.bookingId, helper: req.user._id, status: 'active' },
      { status: 'delivered', deliveredAt: new Date() },
      { new: true }
    );
    if (!booking) return res.status(404).json({ success: false, message: 'Active booking not found for this Helper' });
    return res.json({ success: true, booking });
  } catch (error) {
    return next(error);
  }
}

export async function completeBooking(req, res, next) {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.bookingId, client: req.user._id, status: 'delivered' },
      { status: 'completed', completedAt: new Date() },
      { new: true }
    );
    if (!booking) return res.status(404).json({ success: false, message: 'Only delivered bookings can be completed' });
    await Task.findByIdAndUpdate(booking.task, { status: 'completed' });
    await creditFirstCompletedReferral(booking.client);
    return res.json({ success: true, booking });
  } catch (error) {
    return next(error);
  }
}

export async function requestRevision(req, res, next) {
  try {
    const booking = await Booking.findOne({ _id: req.params.bookingId, client: req.user._id, status: 'delivered' });
    if (!booking) return res.status(404).json({ success: false, message: 'Delivered booking not found' });
    if (booking.revisionUsed) return res.status(400).json({ success: false, message: 'The free revision has already been used' });
    booking.revisionRequested = true;
    booking.revisionUsed = true;
    booking.status = 'active';
    await booking.save();
    await Task.findByIdAndUpdate(booking.task, { status: 'revision' });
    return res.json({ success: true, booking });
  } catch (error) {
    return next(error);
  }
}

export async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findOne({ _id: req.params.bookingId, ...participantFilter(req.user._id) });
    if (!booking || ['completed', 'cancelled'].includes(booking.status)) {
      return res.status(404).json({ success: false, message: 'Booking cannot be cancelled' });
    }
    booking.status = 'cancelled';
    booking.cancelledBy = req.user._id;
    booking.feeAbsorbedBy = req.user.role;
    await booking.save();
    await Task.findByIdAndUpdate(booking.task, { status: 'cancelled' });
    return res.json({ success: true, booking });
  } catch (error) {
    return next(error);
  }
}
