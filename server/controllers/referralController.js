import crypto from 'node:crypto';
import User from '../models/User.js';
import Referral from '../models/Referral.js';
import Wallet from '../models/Wallet.js';
import Transaction from '../models/Transaction.js';

export async function getReferralDetails(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    if (!user.referralCode) {
      user.referralCode = `SKILL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      await user.save();
    }
    const referrals = await Referral.find({ referrer: req.user._id }).populate('referredUser', 'name createdAt');
    return res.json({ success: true, referralCode: user.referralCode, referrals });
  } catch (error) {
    return next(error);
  }
}

export async function applyReferralCode(req, res, next) {
  try {
    const referrer = await User.findOne({ referralCode: req.body.referralCode.toUpperCase(), _id: { $ne: req.user._id } });
    if (!referrer) return res.status(404).json({ success: false, message: 'Referral code not found' });
    if (await Referral.exists({ referredUser: req.user._id })) return res.status(400).json({ success: false, message: 'Referral already applied' });
    const referral = await Referral.create({ referrer: referrer._id, referredUser: req.user._id });
    return res.status(201).json({ success: true, referral });
  } catch (error) {
    return next(error);
  }
}

export async function creditFirstCompletedReferral(userId) {
  const referral = await Referral.findOne({ referredUser: userId, status: 'pending' });
  if (!referral) return;
  const reward = Number(process.env.REFERRAL_REWARD_AMOUNT || 100);
  const wallets = await Wallet.find({ user: { $in: [referral.referrer, referral.referredUser] } });
  for (const wallet of wallets) {
    wallet.balance += reward;
    await wallet.save();
    await Transaction.create({ wallet: wallet._id, type: 'credit', amount: reward, status: 'success' });
  }
  referral.rewardCreditedAmount = reward;
  referral.status = 'credited';
  await referral.save();
}
