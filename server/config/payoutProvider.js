import { getRazorpay } from './razorpay.js';

export async function createRouteTransfer({ accountId, amount, withdrawalId }) {
  if (!accountId) throw new Error('Helper Razorpay Route account is not configured');
  return getRazorpay().transfers.create({
    account: accountId,
    amount: Math.round(amount * 100),
    currency: 'INR',
    mode: 'IMPS',
    purpose: 'payout',
    queue_if_low_balance: true,
    reference_id: `withdrawal_${withdrawalId}`,
    notes: { withdrawalId: withdrawalId.toString() }
  });
}

export async function fetchRouteTransfer(transferId) {
  if (!transferId) throw new Error('Razorpay Route transfer ID is missing');
  return getRazorpay().transfers.fetch(transferId);
}