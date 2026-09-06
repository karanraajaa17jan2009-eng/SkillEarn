import axiosInstance from './axiosInstance';

export const getNotifications = () => axiosInstance.get('/notifications');
export const markNotificationRead = (notificationId) => axiosInstance.patch(`/notifications/${notificationId}/read`);
export const markAllNotificationsRead = () => axiosInstance.patch('/notifications/read-all');
