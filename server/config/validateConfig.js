export function validateProductionConfig(env = process.env) {
  if (env.NODE_ENV !== 'production') return;
  const required = ['MONGO_URI', 'CLIENT_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET', 'RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET', 'EMAIL_HOST', 'EMAIL_USER', 'EMAIL_PASS', 'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_CALLBACK_URL'];
  const missing = required.filter((name) => !env[name]);
  if (missing.length) throw new Error(`Missing production configuration: ${missing.join(', ')}`);
  if (!env.CLIENT_URL.startsWith('https://')) throw new Error('CLIENT_URL must use HTTPS in production');
  if (!env.GOOGLE_CALLBACK_URL.startsWith('https://')) throw new Error('GOOGLE_CALLBACK_URL must use HTTPS in production');
  if (env.JWT_ACCESS_SECRET.length < 32 || env.JWT_REFRESH_SECRET.length < 32) throw new Error('JWT secrets must be at least 32 characters in production');
  if (env.PAYOUT_PROVIDER === 'razorpay_route' && env.RAZORPAY_ROUTE_ENABLED !== 'true') throw new Error('Set RAZORPAY_ROUTE_ENABLED=true only after Route onboarding and staging verification');
}
