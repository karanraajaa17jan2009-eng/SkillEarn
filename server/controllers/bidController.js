import Bid from '../models/Bid.js';
import Task from '../models/Task.js';
import Booking from '../models/Booking.js';

export async function createBid(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.taskId, status: 'open' });
    if (!task) return res.status(404).json({ success: false, message: 'Open task not found' });
    if (task.client.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Clients cannot bid on their own task' });
    }
    if (req.body.proposedAmount < task.budgetMin || req.body.proposedAmount > task.budgetMax) {
      return res.status(400).json({ success: false, message: 'The proposed amount must stay within the task budget' });
    }
    const bid = await Bid.create({ ...req.body, task: task._id, helper: req.user._id });
    return res.status(201).json({ success: true, bid });
  } catch (error) {
    return next(error);
  }
}

export async function listBids(req, res, next) {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    const canView = task.client.toString() === req.user._id.toString() || req.user.role === 'helper';
    if (!canView) return res.status(403).json({ success: false, message: 'You cannot view these bids' });
    const query = { task: task._id };
    if (req.user.role === 'helper') query.helper = req.user._id;
    const bids = await Bid.find(query).populate('helper', 'name profilePhotoUrl').sort({ createdAt: -1 });
    return res.json({ success: true, bids });
  } catch (error) {
    return next(error);
  }
}

export async function acceptBid(req, res, next) {
  try {
    const bid = await Bid.findById(req.params.bidId).populate('task');
    if (!bid || bid.task.client.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Bid not found for this Client' });
    }
    if (bid.status !== 'pending' || bid.task.status !== 'open') {
      return res.status(400).json({ success: false, message: 'This bid is no longer available' });
    }

    bid.status = 'accepted';
    await bid.save();
    await Bid.updateMany({ task: bid.task._id, _id: { $ne: bid._id }, status: 'pending' }, { status: 'rejected' });
    await Task.findByIdAndUpdate(bid.task._id, { status: 'assigned' });
    const booking = await Booking.create({
      task: bid.task._id,
      client: bid.task.client,
      helper: bid.helper,
      finalAmount: bid.proposedAmount,
      paymentMethod: bid.advanceRequested ? 'advance' : 'cod',
      advanceAmountPaid: 0
    });

    return res.status(201).json({ success: true, booking, bid });
  } catch (error) {
    return next(error);
  }
}

export async function rejectBid(req, res, next) {
  try {
    const bid = await Bid.findById(req.params.bidId).populate('task', 'client');
    if (!bid || bid.task.client.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Bid not found for this Client' });
    }
    bid.status = 'rejected';
    await bid.save();
    return res.json({ success: true, bid });
  } catch (error) {
    return next(error);
  }
}
