import axiosInstance from './axiosInstance';

export const getConversations = () => axiosInstance.get('/chat/conversations');
export const createConversation = (payload) => axiosInstance.post('/chat/conversations', payload);
export const getMessages = (conversationId) => axiosInstance.get(`/chat/conversations/${conversationId}/messages`);
