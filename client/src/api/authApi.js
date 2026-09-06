import axiosInstance from './axiosInstance';

export const signup = (payload) => axiosInstance.post('/auth/signup', payload);
export const verifyEmail = (payload) => axiosInstance.post('/auth/verify-email', payload);
export const resendOtp = (payload) => axiosInstance.post('/auth/resend-otp', payload);
export const login = (payload) => axiosInstance.post('/auth/login', payload);
export const requestPasswordReset = (email) => axiosInstance.post('/auth/forgot-password', { email });
export const resetPassword = (payload) => axiosInstance.post('/auth/reset-password', payload);
export const refresh = () => axiosInstance.post('/auth/refresh');
export const logout = () => axiosInstance.post('/auth/logout');
export const exchangeOAuthCode = (code) => axiosInstance.post('/auth/oauth/exchange', { code });
export const uploadIdCard = (file, email) => { const formData = new FormData(); formData.append('file', file); formData.append('email', email); return axiosInstance.post('/uploads/id-card/signup', formData); };
