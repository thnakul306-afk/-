import { type Room, type User, type Message, type InsertRoom, type InsertUser, type InsertMessage, type ChatMessage } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Room methods
  createRoom(room: InsertRoom): Promise<Room>;
  getRoomByCode(code: string): Promise<Room | undefined>;
  deleteRoom(id: string): Promise<void>;

  // User methods
  createUser(user: InsertUser): Promise<User>;
  getUser(id: string): Promise<User | undefined>;
  getUsersByRoom(roomId: string): Promise<User[]>;
  updateUserOnlineStatus(id: string, isOnline: boolean): Promise<void>;
  removeUserFromRoom(id: string): Promise<void>;

  // Message methods
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesByRoom(roomId: string): Promise<ChatMessage[]>;
}

export class MemStorage implements IStorage {
  private rooms: Map<string, Room>;
  private users: Map<string, User>;
  private messages: Map<string, Message>;

  constructor() {
    this.rooms = new Map();
    this.users = new Map();
    this.messages = new Map();
  }

  // Room methods
  async createRoom(insertRoom: InsertRoom): Promise<Room> {
    const id = randomUUID();
    const room: Room = { 
      ...insertRoom, 
      id,
      createdAt: new Date()
    };
    this.rooms.set(id, room);
    return room;
  }

  async getRoomByCode(code: string): Promise<Room | undefined> {
    return Array.from(this.rooms.values()).find(room => room.code === code);
  }

  async deleteRoom(id: string): Promise<void> {
    this.rooms.delete(id);
    // Also clean up users and messages for this room
    Array.from(this.users.entries()).forEach(([userId, user]) => {
      if (user.roomId === id) {
        this.users.delete(userId);
      }
    });
    Array.from(this.messages.entries()).forEach(([messageId, message]) => {
      if (message.roomId === id) {
        this.messages.delete(messageId);
      }
    });
  }

  // User methods
  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      roomId: insertUser.roomId || null,
      isOnline: true,
      joinedAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUsersByRoom(roomId: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.roomId === roomId);
  }

  async updateUserOnlineStatus(id: string, isOnline: boolean): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      this.users.set(id, { ...user, isOnline });
    }
  }

  async removeUserFromRoom(id: string): Promise<void> {
    this.users.delete(id);
  }

  // Message methods
  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = { 
      ...insertMessage, 
      id,
      type: insertMessage.type || 'text',
      timestamp: new Date()
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesByRoom(roomId: string): Promise<ChatMessage[]> {
    const roomMessages = Array.from(this.messages.values())
      .filter(message => message.roomId === roomId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    const chatMessages: ChatMessage[] = [];
    for (const message of roomMessages) {
      const user = await this.getUser(message.userId);
      chatMessages.push({
        ...message,
        username: user?.username || 'Unknown User'
      });
    }

    return chatMessages;
  }
}

export const storage = new MemStorage();
