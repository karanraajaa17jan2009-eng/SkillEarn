import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import User from '../models/User.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import { inspectContactSharing } from '../middleware/contentFilterMiddleware.js';
import { sendEmail } from '../utils/sendEmail.js';

const onlineUsers = new Map();

export function configureSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(payload.id).select('-password');
      if (!user || !user.isActive) return next(new Error('Authentication required'));
      socket.user = user;
      return next();
    } catch {
      return next(new Error('Invalid socket access token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    onlineUsers.set(userId, (onlineUsers.get(userId) || 0) + 1);
    socket.join(`user:${userId}`);
    socket.emit('presence_snapshot', [...onlineUsers.keys()]);
    socket.broadcast.emit('presence_changed', { userId, online: true });

    socket.on('join_conversation', async (conversationId) => {
      const conversation = await Conversation.findOne({ _id: conversationId, participants: socket.user._id });
      if (conversation) socket.join(`conversation:${conversationId}`);
    });

    socket.on('send_message', async ({ conversationId, text, attachmentUrl }) => {
      try {
        const conversation = await Conversation.findOne({ _id: conversationId, participants: socket.user._id });
        if (!conversation || !text?.trim()) return socket.emit('chat_error', { message: 'Message could not be sent' });
        const flagged = inspectContactSharing(text);
        const message = await Message.create({ conversation: conversation._id, sender: socket.user._id, text: text.trim(), attachmentUrl, flaggedForContactSharing: flagged });
        conversation.lastMessageAt = new Date();
        await conversation.save();
        const recipientId = conversation.participants.find((participant) => participant.toString() !== userId);
        if (flagged) {
          socket.emit('message_blocked', { message: 'For your safety and platform protection, please keep contact details and payments within SkillEarn', flaggedMessageId: message._id });
          return;
        }
        io.to(`conversation:${conversationId}`).emit('new_message', message);
        if (!onlineUsers.has(recipientId.toString())) {
          const recipient = await User.findById(recipientId);
          await Notification.create({ user: recipientId, type: 'offline_message', message: 'You have a new unread SkillEarn message', relatedLink: `/mission-room/${conversationId}` });
          if (recipient) {
            await sendEmail({ to: recipient.email, subject: 'You have a new SkillEarn message', text: 'A SkillEarn user sent you a message while you were offline. Sign in to read it.' });
          }
        }
      } catch (error) {
        socket.emit('chat_error', { message: error.message });
      }
    });

    socket.on('disconnect', () => {
      const connections = (onlineUsers.get(userId) || 1) - 1;
      if (connections <= 0) {
        onlineUsers.delete(userId);
        socket.broadcast.emit('presence_changed', { userId, online: false });
      } else {
        onlineUsers.set(userId, connections);
      }
    });
  });

  return io;
}
