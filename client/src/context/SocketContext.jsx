import { createContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../hooks/useAuth';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { accessToken } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  useEffect(() => {
    if (!accessToken) { setSocket(null); return undefined; }
    const client = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', { auth: { token: accessToken }, withCredentials: true });
    client.on('presence_snapshot', setOnlineUsers);
    client.on('presence_changed', ({ userId, online }) => setOnlineUsers((current) => online ? [...new Set([...current, userId])] : current.filter((id) => id !== userId)));
    setSocket(client);
    return () => { client.disconnect(); setSocket(null); };
  }, [accessToken]);
  return <SocketContext.Provider value={{ socket, onlineUsers }}>{children}</SocketContext.Provider>;
}

export { SocketContext };
