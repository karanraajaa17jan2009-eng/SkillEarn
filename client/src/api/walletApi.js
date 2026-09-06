import axiosInstance from './axiosInstance';

export const getWallet = () => axiosInstance.get('/wallet');
export const getWithdrawals = () => axiosInstance.get('/wallet/withdrawals');
export const requestWithdrawal = (payload) => axiosInstance.post('/wallet/withdrawals', payload);
