import User from '../models/User.js';
import Message from '../models/Message.js';
import Booking from '../models/Booking.js';
import Transaction from '../models/Transaction.js';
import Dispute from '../models/Dispute.js';

export async function getAdminStats(_req, res, next) {
  try {
    const [activeUsers, completedBookings, commissionTransactions, openDisputes] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Booking.countDocuments({ status: 'completed' }),
      Transaction.aggregate([{ $match: { type: 'commission', status: 'success' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Dispute.countDocuments({ status: { $in: ['open', 'under_review'] } })
    ]);
    const gmv = await Booking.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$finalAmount' } } }]);
    return res.json({ success: true, stats: { activeUsers, completedBookings, openDisputes, gmv: gmv[0]?.total || 0, commissionEarned: commissionTransactions[0]?.total || 0 } });
  } catch (error) {
    return next(error);
  }
}

export async function listStudentVerifications(_req, res, next) {
  try {
    const users = await User.find({ role: 'helper', isStudent: true, isIdVerified: false }).select('-password').sort({ createdAt: 1 });
    return res.json({ success: true, users });
  } catch (error) {
    return next(error);
  }
}

export async function resolveStudentVerification(req, res, next) {
  try {
    const user = await User.findOneAndUpdate({ _id: req.params.userId, role: 'helper', isStudent: true }, { isIdVerified: req.body.approved === true }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'Student verification record not found' });
    return res.json({ success: true, user });
  } catch (error) {
    return next(error);
  }
}

export async function assignRouteAccount(req, res, next) {
  try {
    const accountId = req.body.razorpayRouteAccountId?.trim();
    if (!/^acc_[A-Za-z0-9]+$/.test(accountId || '')) {
      return res.status(400).json({ success: false, message: 'A valid Razorpay Route linked-account ID is required' });
    }
    const user = await User.findOneAndUpdate(
      { _id: req.params.userId, role: 'helper', isActive: true },
      { razorpayRouteAccountId: accountId },
      { new: true, runValidators: true }
    ).select('name email role razorpayRouteAccountId');
    if (!user) return res.status(404).json({ success: false, message: 'Active Helper not found' });
    return res.json({ success: true, user });
  } catch (error) {
    return next(error);
  }
}

export async function listFlaggedMessages(_req, res, next) {
  try {
    const messages = await Message.find({ flaggedForContactSharing: true }).populate('sender conversation').sort({ createdAt: -1 });
    return res.json({ success: true, messages });
  } catch (error) {
    return next(error);
  }
}

export async function listAdminDisputes(_req, res, next) {
  try {
    const disputes = await Dispute.find({ status: { $ne: 'resolved' } }).populate('booking raisedBy').sort({ createdAt: 1 });
    return res.json({ success: true, disputes });
  } catch (error) {
    return next(error);
  }
}
