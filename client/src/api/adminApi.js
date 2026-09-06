import axiosInstance from './axiosInstance';

export const getAdminStats = () => axiosInstance.get('/admin/stats');
export const getFlaggedMessages = () => axiosInstance.get('/admin/flagged-messages');
export const getAdminDisputes = () => axiosInstance.get('/admin/disputes');
