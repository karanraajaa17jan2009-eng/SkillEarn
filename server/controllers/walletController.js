import mongoose from 'mongoose';
import Wallet from '../models/Wallet.js';
import Transaction from '../models/Transaction.js';
import Withdrawal from '../models/Withdrawal.js';

export async function getWallet(req, res, next) {
  try {
    const wallet = await Wallet.findOne({ user: req.user._id });
    const transactions = await Transaction.find({ wallet: wallet?._id }).sort({ createdAt: -1 }).limit(100);
    return res.json({ success: true, wallet, transactions });
  } catch (error) {
    return next(error);
  }
}

export async function requestWithdrawal(req, res, next) {
  const session = await mongoose.startSession();
  try {
    const amount = Number(req.body.amount);
    const upiId = typeof req.body.upiId === 'string' ? req.body.upiId.trim() : '';
    const bankDetails = req.body.bankDetails;
    const hasValidUpi = /^[\w.-]+@[\w.-]+$/.test(upiId);
    const hasValidBank = bankDetails && typeof bankDetails === 'object' && bankDetails.accountName && /^\d{6,24}$/.test(String(bankDetails.accountNumber)) && /^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(String(bankDetails.ifsc));
    if (!Number.isFinite(amount) || amount <= 0 || (!hasValidUpi && !hasValidBank)) {
      return res.status(400).json({ success: false, message: 'Enter a valid UPI ID or bank account destination' });
    }
    session.startTransaction();
    const wallet = await Wallet.findOneAndUpdate({ user: req.user._id, balance: { $gte: amount } }, { $inc: { balance: -amount } }, { new: true, session });
    if (!wallet) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: 'Withdrawal amount exceeds available balance' });
    }
    const [withdrawal] = await Withdrawal.create([{ helper: req.user._id, amount, upiId: hasValidUpi ? upiId : undefined, bankDetails: hasValidBank ? bankDetails : undefined }], { session });
    await Transaction.create([{ wallet: wallet._id, type: 'debit', amount, status: 'pending' }], { session });
    await session.commitTransaction();
    return res.status(201).json({ success: true, withdrawal, wallet });
  } catch (error) {
    await session.abortTransaction().catch(() => {});
    return next(error);
  } finally {
    await session.endSession();
  }
}

export async function listWithdrawals(req, res, next) {
  try {
    const withdrawals = await Withdrawal.find({ helper: req.user._id }).sort({ requestedAt: -1 });
    return res.json({ success: true, withdrawals });
  } catch (error) {
    return next(error);
  }
}
