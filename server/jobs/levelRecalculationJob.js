import cron from 'node-cron';
import HelperProfile from '../models/HelperProfile.js';
import Dispute from '../models/Dispute.js';
import Booking from '../models/Booking.js';
import { recalculateHelperLevel } from '../utils/levelEngine.js';

export function startLevelRecalculationJob() {
  cron.schedule('0 2 * * *', async () => {
    const profiles = await HelperProfile.find();
    for (const profile of profiles) {
      const disputes = await Dispute.countDocuments({ status: 'resolved', booking: { $in: await Booking.find({ helper: profile.user }).distinct('_id') } });
      await recalculateHelperLevel(profile, disputes);
    }
  });
}
