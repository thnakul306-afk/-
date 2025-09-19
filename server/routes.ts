import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertRoomSchema, insertUserSchema, insertMessageSchema, type WSMessage, type RoomData } from "@shared/schema";
import { randomUUID } from "crypto";

interface ExtendedWebSocket extends WebSocket {
  userId?: string;
  roomId?: string;
  username?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server setup
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store active connections
  const connections = new Map<string, ExtendedWebSocket>();

  function generateRoomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      if (i < 2) result += '-';
    }
    return result;
  }

  function broadcastToRoom(roomId: string, message: WSMessage, excludeUserId?: string) {
    connections.forEach((ws, userId) => {
      if (ws.roomId === roomId && ws.readyState === WebSocket.OPEN && userId !== excludeUserId) {
        ws.send(JSON.stringify(message));
      }
    });
  }

  function sendToUser(userId: string, message: WSMessage) {
    const ws = connections.get(userId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  wss.on('connection', (ws: ExtendedWebSocket) => {
    console.log('WebSocket connection established');

    ws.on('message', async (data) => {
      try {
        const message: WSMessage = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'join_room': {
            const { roomCode, username } = message.payload;
            
            if (!roomCode || !username) {
              sendToUser(ws.userId!, { type: 'error', payload: { message: 'Room code and username are required' } });
              return;
            }

            // Find or create room
            let room = await storage.getRoomByCode(roomCode);
            if (!room) {
              // Create new room if it doesn't exist
              room = await storage.createRoom({ code: roomCode });
            }

            // Create user
            const user = await storage.createUser({ username, roomId: room.id });
            
            // Update WebSocket with user info
            ws.userId = user.id;
            ws.roomId = room.id;
            ws.username = username;
            connections.set(user.id, ws);

            // Get room data
            const users = await storage.getUsersByRoom(room.id);
            const messages = await storage.getMessagesByRoom(room.id);

            // Send room data to joining user
            const roomData: RoomData = { room, users, messages };
            sendToUser(user.id, { type: 'join_room', payload: roomData });

            // Broadcast user joined to other users in room
            broadcastToRoom(room.id, { 
              type: 'user_joined', 
              payload: { user, message: `${username} เข้าร่วมห้องแชท` }
            }, user.id);

            // Send updated user list to all users in room
            const updatedUsers = await storage.getUsersByRoom(room.id);
            broadcastToRoom(room.id, { type: 'room_users', payload: updatedUsers });
            sendToUser(user.id, { type: 'room_users', payload: updatedUsers });

            break;
          }

          case 'send_message': {
            const { content, type = 'text' } = message.payload;
            
            if (!ws.userId || !ws.roomId || !content.trim()) {
              sendToUser(ws.userId!, { type: 'error', payload: { message: 'Invalid message data' } });
              return;
            }

            // Create message
            const newMessage = await storage.createMessage({
              content: content.trim(),
              type,
              userId: ws.userId,
              roomId: ws.roomId
            });

            // Get user info for the message
            const user = await storage.getUser(ws.userId);
            const chatMessage = {
              ...newMessage,
              username: user?.username || 'Unknown User'
            };

            // Broadcast message to all users in room
            broadcastToRoom(ws.roomId, { type: 'new_message', payload: chatMessage });
            sendToUser(ws.userId, { type: 'new_message', payload: chatMessage });

            break;
          }

          case 'leave_room': {
            if (ws.userId && ws.roomId) {
              const user = await storage.getUser(ws.userId);
              
              // Remove user from storage
              await storage.removeUserFromRoom(ws.userId);
              
              // Broadcast user left
              broadcastToRoom(ws.roomId, { 
                type: 'user_left', 
                payload: { user, message: `${ws.username} ออกจากห้องแชท` }
              }, ws.userId);

              // Send updated user list
              const updatedUsers = await storage.getUsersByRoom(ws.roomId);
              broadcastToRoom(ws.roomId, { type: 'room_users', payload: updatedUsers });

              // Remove from connections
              connections.delete(ws.userId);
              
              // Clear WebSocket user info
              ws.userId = undefined;
              ws.roomId = undefined;
              ws.username = undefined;
            }
            break;
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        if (ws.userId) {
          sendToUser(ws.userId, { type: 'error', payload: { message: 'Invalid message format' } });
        }
      }
    });

    ws.on('close', async () => {
      console.log('WebSocket connection closed');
      
      if (ws.userId && ws.roomId) {
        const user = await storage.getUser(ws.userId);
        
        // Remove user from storage
        await storage.removeUserFromRoom(ws.userId);
        
        // Broadcast user left
        broadcastToRoom(ws.roomId, { 
          type: 'user_left', 
          payload: { user, message: `${ws.username} ออกจากห้องแชท` }
        }, ws.userId);

        // Send updated user list
        const updatedUsers = await storage.getUsersByRoom(ws.roomId);
        broadcastToRoom(ws.roomId, { type: 'room_users', payload: updatedUsers });

        // Remove from connections
        connections.delete(ws.userId);
      }
    });
  });

  // REST API routes
  app.post('/api/rooms', async (req, res) => {
    try {
      const roomCode = generateRoomCode();
      const room = await storage.createRoom({ code: roomCode });
      res.json(room);
    } catch (error) {
      res.status(500).json({ message: 'Failed to create room' });
    }
  });

  app.get('/api/rooms/:code', async (req, res) => {
    try {
      const room = await storage.getRoomByCode(req.params.code);
      if (!room) {
        return res.status(404).json({ message: 'Room not found' });
      }
      res.json(room);
    } catch (error) {
      res.status(500).json({ message: 'Failed to get room' });
    }
  });

  return httpServer;
}
