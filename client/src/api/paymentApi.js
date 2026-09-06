import axiosInstance from './axiosInstance';

export const createPaymentOrder = (bookingId) => axiosInstance.post('/payments/order', { bookingId });
export const verifyPayment = (payload) => axiosInstance.post('/payments/verify', payload);
export const releaseEscrow = (bookingId) => axiosInstance.post(`/payments/bookings/${bookingId}/release`);
export const createMilestonePaymentOrder = (milestoneId) => axiosInstance.post(`/payments/milestones/${milestoneId}/order`);
export const verifyMilestonePayment = (payload) => axiosInstance.post('/payments/milestones/verify', payload);
export const releaseMilestoneEscrow = (milestoneId) => axiosInstance.post(`/payments/milestones/${milestoneId}/release`);
