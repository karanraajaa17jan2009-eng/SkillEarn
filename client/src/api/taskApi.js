import axiosInstance from './axiosInstance';

export const getTemplates = (category) => axiosInstance.get('/tasks/templates/list', { params: category ? { category } : {} });
export const getPricing = (params) => axiosInstance.get('/tasks/pricing/suggestion', { params });
export const createTask = (payload) => axiosInstance.post('/tasks', payload);
export const getTasks = (params) => axiosInstance.get('/tasks', { params });
