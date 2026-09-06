import axiosInstance from './axiosInstance';

export const getBookings = () => axiosInstance.get('/bookings');
export const getBooking = (bookingId) => axiosInstance.get(`/bookings/${bookingId}`);
export const startBooking = (bookingId) => axiosInstance.patch(`/bookings/${bookingId}/start`);
export const deliverBooking = (bookingId) => axiosInstance.patch(`/bookings/${bookingId}/deliver`);
export const completeBooking = (bookingId) => axiosInstance.patch(`/bookings/${bookingId}/complete`);
export const requestRevision = (bookingId) => axiosInstance.patch(`/bookings/${bookingId}/revision`);
export const getMilestones = (bookingId) => axiosInstance.get(`/milestones/${bookingId}`);
export const updateMilestone = (bookingId, milestoneId, status) => axiosInstance.patch(`/milestones/${bookingId}/${milestoneId}/status`, { status });
