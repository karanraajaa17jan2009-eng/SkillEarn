import test from 'node:test';
import assert from 'node:assert/strict';
import { RAZORPAY_CURRENCY, commissionFor, toPaise } from '../utils/paymentUtils.js';
import { payoutProviderEnabled } from '../utils/payoutPolicy.js';
import { validateProductionConfig } from '../config/validateConfig.js';

test('Razorpay amounts are represented as INR paise', () => {
  assert.equal(RAZORPAY_CURRENCY, 'INR');
  assert.equal(toPaise(125.5), 12550);
});

test('invalid payment amounts are rejected', () => {
  assert.throws(() => toPaise(0), /greater than zero/);
  assert.throws(() => toPaise('not-a-number'), /greater than zero/);
});

test('commission is calculated from rupee values', () => {
  process.env.PLATFORM_COMMISSION_PERCENT = '10';
  assert.equal(commissionFor(250), 25);
});

test('payout processing is disabled unless a real provider is configured', () => {
  assert.equal(payoutProviderEnabled('disabled'), false);
  assert.equal(payoutProviderEnabled('razorpay_route'), true);
});

test('production configuration rejects insecure or incomplete deployment settings', () => {
  assert.throws(() => validateProductionConfig({ NODE_ENV: 'production' }), /Missing production configuration/);
  assert.throws(() => validateProductionConfig({ NODE_ENV: 'production', MONGO_URI: 'mongo', CLIENT_URL: 'http://app.test' }), /Missing production configuration/);
});