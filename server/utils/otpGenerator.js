import crypto from 'node:crypto';

export function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

export function otpExpiry() {
  return new Date(Date.now() + 10 * 60 * 1000);
}
