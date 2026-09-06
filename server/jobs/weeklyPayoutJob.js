import cron from 'node-cron';
import Withdrawal from '../models/Withdrawal.js';
import User from '../models/User.js';
import { sendEmail } from '../utils/sendEmail.js';
import { payoutProviderEnabled } from '../utils/payoutPolicy.js';
import { createRouteTransfer, fetchRouteTransfer } from '../config/payoutProvider.js';

export function startWeeklyPayoutJob() {
  cron.schedule('0 0 * * 1', async () => {
    if (!payoutProviderEnabled()) {
      console.warn('Payout job skipped: configure PAYOUT_PROVIDER=razorpay_route before processing withdrawals.');
      return;
    }
    const withdrawals = await Withdrawal.find({ status: { $in: ['requested', 'processing'] } }).populate('helper', 'email name razorpayRouteAccountId');
    for (const withdrawal of withdrawals) {
      try {
        if (withdrawal.status === 'requested') {
          const transfer = await createRouteTransfer({ accountId: withdrawal.helper?.razorpayRouteAccountId, amount: withdrawal.amount, withdrawalId: withdrawal._id });
          withdrawal.providerTransferId = transfer.id;
          withdrawal.status = 'processing';
          await withdrawal.save();
        } else {
          const transfer = await fetchRouteTransfer(withdrawal.providerTransferId);
          if (transfer.status === 'processed') {
            withdrawal.status = 'paid';
            withdrawal.processedAt = new Date();
            await withdrawal.save();
            if (withdrawal.helper?.email) await sendEmail({ to: withdrawal.helper.email, subject: 'SkillEarn payout processed', text: `Your INR ${withdrawal.amount} withdrawal has been processed.` });
          } else if (['failed', 'reversed'].includes(transfer.status)) {
            withdrawal.status = 'failed';
            await withdrawal.save();
            if (withdrawal.helper?.email) await sendEmail({ to: withdrawal.helper.email, subject: 'SkillEarn payout failed', text: `Your INR ${withdrawal.amount} withdrawal could not be processed. Please contact support.` });
          }
        }
      } catch (error) {
        if (withdrawal.status === 'requested') {
          withdrawal.status = 'failed';
          await withdrawal.save();
        }
        console.error(`Payout ${withdrawal._id} failed: ${error.message}`);
        if (withdrawal.helper?.email && withdrawal.status === 'failed') await sendEmail({ to: withdrawal.helper.email, subject: 'SkillEarn payout failed', text: `Your INR ${withdrawal.amount} withdrawal could not be processed. Please contact support.` });
      }
    }
  });
}
