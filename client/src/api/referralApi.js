import axiosInstance from './axiosInstance';

export const getReferralDetails = () => axiosInstance.get('/referrals');
export const applyReferralCode = (referralCode) => axiosInstance.post('/referrals/apply', { referralCode });
