export function payoutProviderEnabled(provider = process.env.PAYOUT_PROVIDER) {
  return provider === 'razorpay_route';
}