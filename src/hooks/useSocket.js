/**
 * useSocket — React hook that manages the Socket.IO connection lifecycle.
 *
 * Connects when the component mounts (using the JWT from localStorage),
 * and disconnects cleanly when the component unmounts.
 *
 * Usage:
 *   const { socket, isConnected } = useSocket();
 */

import { useState, useEffect } from 'react';
import { connectSocket, disconnectSocket, getSocket } from '../services/socket';

export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const sock = connectSocket(token);

    function onConnect()    { setIsConnected(true); }
    function onDisconnect() { setIsConnected(false); }

    sock.on('connect', onConnect);
    sock.on('disconnect', onDisconnect);

    // Set initial state in case the socket was already connected
    setIsConnected(sock.connected);

    return () => {
      sock.off('connect', onConnect);
      sock.off('disconnect', onDisconnect);
      // Don't disconnect here — the socket is shared across pages.
      // Only disconnect on logout (handled in AuthContext).
    };
  }, []);

  return { socket: getSocket(), isConnected };
}
