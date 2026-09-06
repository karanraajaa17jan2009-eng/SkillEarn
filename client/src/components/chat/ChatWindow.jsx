import { useEffect, useState } from 'react';
import { getMessages } from '../../api/chatApi';
import { useSocket } from '../../hooks/useSocket';

export default function ChatWindow({ conversation, currentUserId }) {
  const { socket, onlineUsers } = useSocket();
  const [messages, setMessages] = useState([]); const [text, setText] = useState(''); const [warning, setWarning] = useState('');
  const recipient = conversation?.participants?.find((participant) => participant._id !== currentUserId);
  useEffect(() => { if (!conversation) return undefined; getMessages(conversation._id).then((response) => setMessages(response.data.messages)); socket?.emit('join_conversation', conversation._id); const addMessage = (message) => { if (message.conversation === conversation._id || message.conversation?._id === conversation._id) setMessages((current) => [...current, message]); }; const blocked = ({ message }) => setWarning(message); socket?.on('new_message', addMessage); socket?.on('message_blocked', blocked); return () => { socket?.off('new_message', addMessage); socket?.off('message_blocked', blocked); }; }, [conversation, socket]);
  function send(event) { event.preventDefault(); if (!text.trim() || !socket || !conversation) return; socket.emit('send_message', { conversationId: conversation._id, text }); setText(''); }
  if (!conversation) return <div className="grid h-full place-items-center p-8 text-center text-ink/50">Choose a conversation to enter the Mission Room.</div>;
  return <div className="flex h-full min-h-[520px] flex-col"><header className="border-b border-ink/10 p-5"><p className="font-display text-xl font-black">{recipient?.name || 'Mission Room'}</p><p className="text-xs text-ink/50">{recipient && onlineUsers.includes(recipient._id) ? 'Active now' : 'Offline'}</p></header><div className="flex-1 space-y-3 overflow-y-auto p-5">{messages.map((message) => <div key={message._id} className={`max-w-[80%] rounded-2xl p-3 text-sm ${message.sender?._id === currentUserId || message.sender === currentUserId ? 'ml-auto bg-ink text-white' : 'bg-paper'}`}>{message.text}</div>)}{warning && <p className="rounded-2xl bg-flame/10 p-3 text-xs font-bold text-flame">{warning}</p>}</div><form onSubmit={send} className="flex gap-2 border-t border-ink/10 p-4"><input value={text} onChange={(event) => setText(event.target.value)} placeholder="Write a message..." className="min-w-0 flex-1 rounded-full bg-paper px-4 py-3 text-sm outline-none" /><button className="rounded-full bg-flame px-5 py-3 text-sm font-bold text-white">Send</button></form></div>;
}
