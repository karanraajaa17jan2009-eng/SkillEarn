import axiosInstance from './axiosInstance';

export const createReview = (payload) => axiosInstance.post('/reviews', payload);
export const getBookingReviews = (bookingId) => axiosInstance.get(`/reviews/booking/${bookingId}`);
