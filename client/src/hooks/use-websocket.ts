import { useEffect, useRef, useState } from 'react';
import { type WSMessage, type RoomData, type ChatMessage, type User } from '@shared/schema';

interface UseWebSocketProps {
  onRoomJoined?: (data: RoomData) => void;
  onMessage?: (message: ChatMessage) => void;
  onUserJoined?: (user: User, systemMessage: string) => void;
  onUserLeft?: (user: User, systemMessage: string) => void;
  onUsersUpdated?: (users: User[]) => void;
  onError?: (error: string) => void;
}

export function useWebSocket({
  onRoomJoined,
  onMessage,
  onUserJoined,
  onUserLeft,
  onUsersUpdated,
  onError
}: UseWebSocketProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const connect = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    
    setIsConnecting(true);
    
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      setIsConnecting(false);
    };

    ws.onmessage = (event) => {
      try {
        const message: WSMessage = JSON.parse(event.data);
        
        switch (message.type) {
          case 'join_room':
            onRoomJoined?.(message.payload);
            break;
          case 'new_message':
            onMessage?.(message.payload);
            break;
          case 'user_joined':
            onUserJoined?.(message.payload.user, message.payload.message);
            break;
          case 'user_left':
            onUserLeft?.(message.payload.user, message.payload.message);
            break;
          case 'room_users':
            onUsersUpdated?.(message.payload);
            break;
          case 'error':
            onError?.(message.payload.message);
            break;
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      setIsConnecting(false);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setIsConnecting(false);
      onError?.('Connection error');
    };
  };

  const disconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  };

  const sendMessage = (message: WSMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  };

  const joinRoom = (roomCode: string, username: string) => {
    sendMessage({
      type: 'join_room',
      payload: { roomCode, username }
    });
  };

  const leaveRoom = () => {
    sendMessage({ type: 'leave_room' });
  };

  const sendChatMessage = (content: string, type: string = 'text') => {
    sendMessage({
      type: 'send_message',
      payload: { content, type }
    });
  };

  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  return {
    isConnected,
    isConnecting,
    connect,
    disconnect,
    joinRoom,
    leaveRoom,
    sendChatMessage
  };
}
