import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import HelperProfile from '../models/HelperProfile.js';
import ClientProfile from '../models/ClientProfile.js';
import Dispute from '../models/Dispute.js';
import { recalculateHelperLevel } from '../utils/levelEngine.js';

export async function createReview(req, res, next) {
  try {
    const booking = await Booking.findOne({ _id: req.body.bookingId, status: 'completed', $or: [{ client: req.user._id }, { helper: req.user._id }] });
    if (!booking) return res.status(404).json({ success: false, message: 'Completed booking not found' });
    const reviewerRole = booking.client.toString() === req.user._id.toString() ? 'client' : 'helper';
    const reviewee = reviewerRole === 'client' ? booking.helper : booking.client;
    const review = await Review.create({ booking: booking._id, reviewer: req.user._id, reviewee, reviewerRole, rating: req.body.rating, comment: req.body.comment });

    if (reviewerRole === 'client') {
      const profile = await HelperProfile.findOne({ user: booking.helper });
      const reviews = await Review.find({ reviewee: booking.helper, reviewerRole: 'client' });
      profile.avgRating = reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length;
      profile.completedTasksCount = await Booking.countDocuments({ helper: booking.helper, status: 'completed' });
      profile.onTimeRate = await calculateOnTimeRate(booking.helper);
      const disputes = await Dispute.countDocuments({ status: 'resolved', raisedBy: booking.client });
      await recalculateHelperLevel(profile, disputes);
    } else {
      const profile = await ClientProfile.findOne({ user: booking.client });
      const reviews = await Review.find({ reviewee: booking.client, reviewerRole: 'helper' });
      profile.trustScore = Number(((reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length) * 20).toFixed(2));
      await profile.save();
    }
    return res.status(201).json({ success: true, review });
  } catch (error) {
    return next(error);
  }
}

export async function listBookingReviews(req, res, next) {
  try {
    const reviews = await Review.find({ booking: req.params.bookingId }).populate('reviewer reviewee', 'name profilePhotoUrl').sort({ createdAt: 1 });
    return res.json({ success: true, reviews });
  } catch (error) {
    return next(error);
  }
}

async function calculateOnTimeRate(helperId) {
  const delivered = await Booking.find({ helper: helperId, status: { $in: ['delivered', 'completed'] }, deliveredAt: { $ne: null } }).populate('task', 'deadline');
  if (!delivered.length) return 0;
  return (delivered.filter((booking) => booking.deliveredAt <= booking.task.deadline).length / delivered.length) * 100;
}
