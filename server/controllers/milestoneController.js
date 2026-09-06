import Booking from '../models/Booking.js';
import Milestone from '../models/Milestone.js';
import { releaseMilestoneEscrow } from './paymentController.js';

async function getParticipantBooking(bookingId, userId) {
  return Booking.findOne({ _id: bookingId, $or: [{ client: userId }, { helper: userId }] });
}

export async function createMilestone(req, res, next) {
  try {
    const booking = await Booking.findOne({ _id: req.params.bookingId, client: req.user._id });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found for this Client' });
    booking.isMilestoneBased = true;
    await booking.save();
    const milestone = await Milestone.create({ ...req.body, booking: booking._id });
    return res.status(201).json({ success: true, milestone });
  } catch (error) {
    return next(error);
  }
}

export async function listMilestones(req, res, next) {
  try {
    if (!(await getParticipantBooking(req.params.bookingId, req.user._id))) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    const milestones = await Milestone.find({ booking: req.params.bookingId }).sort({ order: 1 });
    return res.json({ success: true, milestones });
  } catch (error) {
    return next(error);
  }
}

export async function updateMilestoneStatus(req, res, next) {
  try {
    const booking = await getParticipantBooking(req.params.bookingId, req.user._id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    const allowedStatuses = req.user.role === 'helper' ? ['in_progress', 'delivered'] : ['approved'];
    if (!allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({ success: false, message: 'This role cannot set that milestone status' });
    }
    const milestone = await Milestone.findOneAndUpdate(
      { _id: req.params.milestoneId, booking: booking._id },
      { status: req.body.status },
      { new: true }
    );
    if (!milestone) return res.status(404).json({ success: false, message: 'Milestone not found' });
    if (req.body.status === 'approved' && milestone.paymentStatus !== 'paid') {
      return res.status(400).json({ success: false, message: 'Milestone must be paid before approval' });
    }
    if (req.body.status === 'approved' && milestone.status === 'paid') {
      return res.status(409).json({ success: false, message: 'Milestone is already settled' });
    }
    return res.json({ success: true, milestone });
  } catch (error) {
    return next(error);
  }
}
