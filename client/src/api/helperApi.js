import axiosInstance from './axiosInstance';

export const getHelpers = (params) => axiosInstance.get('/helpers', { params });
export const getHelper = (helperId) => axiosInstance.get(`/helpers/${helperId}`);
export const addPortfolioWork = (payload) => axiosInstance.post('/helpers/me/portfolio', payload);
export const removePortfolioWork = (workId) => axiosInstance.delete(`/helpers/me/portfolio/${workId}`);
export const uploadPortfolioImage = (file) => { const formData = new FormData(); formData.append('file', file); return axiosInstance.post('/uploads/portfolio', formData); };
