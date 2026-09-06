export const RAZORPAY_CURRENCY = 'INR';

export function toPaise(amount) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) throw new Error('Amount must be greater than zero');
  return Math.round(numericAmount * 100);
}

export function commissionFor(amount) {
  return amount * (Number(process.env.PLATFORM_COMMISSION_PERCENT || 10) / 100);
}