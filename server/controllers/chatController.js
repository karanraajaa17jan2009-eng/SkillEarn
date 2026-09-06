import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

export async function listConversations(req, res, next) {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'name profilePhotoUrl role lastActiveAt')
      .sort({ lastMessageAt: -1 });
    return res.json({ success: true, conversations });
  } catch (error) {
    return next(error);
  }
}

export async function getMessages(req, res, next) {
  try {
    const conversation = await Conversation.findOne({ _id: req.params.conversationId, participants: req.user._id });
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });
    const messages = await Message.find({ conversation: conversation._id }).populate('sender', 'name profilePhotoUrl').sort({ createdAt: 1 });
    await Message.updateMany({ conversation: conversation._id, sender: { $ne: req.user._id }, readAt: null }, { readAt: new Date() });
    return res.json({ success: true, messages });
  } catch (error) {
    return next(error);
  }
}

export async function createConversation(req, res, next) {
  try {
    const participants = [...new Set([req.user._id.toString(), req.body.participantId])];
    if (participants.length !== 2) return res.status(400).json({ success: false, message: 'A conversation requires two different users' });
    let conversation = await Conversation.findOne({ participants: { $all: participants, $size: 2 }, relatedBooking: req.body.relatedBooking, relatedTask: req.body.relatedTask });
    if (!conversation) conversation = await Conversation.create({ participants, relatedBooking: req.body.relatedBooking, relatedTask: req.body.relatedTask });
    return res.status(201).json({ success: true, conversation });
  } catch (error) {
    return next(error);
  }
}

export async function postMessage(req, res, next) {
  try {
    const conversation = await Conversation.findOne({ _id: req.params.conversationId, participants: req.user._id });
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });
    const message = await Message.create({ conversation: conversation._id, sender: req.user._id, text: req.body.text, attachmentUrl: req.body.attachmentUrl, flaggedForContactSharing: req.contactSharingFlagged });
    conversation.lastMessageAt = new Date();
    await conversation.save();
    if (req.contactSharingFlagged) {
      return res.status(400).json({ success: false, flagged: true, message: 'For your safety and platform protection, please keep contact details and payments within SkillEarn' });
    }
    return res.status(201).json({ success: true, message });
  } catch (error) {
    return next(error);
  }
}
