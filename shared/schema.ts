import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const rooms = pgTable("rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull(),
  roomId: varchar("room_id").references(() => rooms.id),
  isOnline: boolean("is_online").default(true).notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  type: text("type").notNull().default("text"), // "text" | "voice" | "system"
  userId: varchar("user_id").references(() => users.id).notNull(),
  roomId: varchar("room_id").references(() => rooms.id).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertRoomSchema = createInsertSchema(rooms).pick({
  code: true,
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  roomId: true,
});

export const insertMessageSchema = createInsertSchema(messages).pick({
  content: true,
  type: true,
  userId: true,
  roomId: true,
});

export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof rooms.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// WebSocket message types
export interface WSMessage {
  type: 'join_room' | 'leave_room' | 'send_message' | 'user_joined' | 'user_left' | 'new_message' | 'room_users' | 'error';
  payload?: any;
}

export interface ChatMessage extends Message {
  username: string;
}

export interface RoomData {
  room: Room;
  users: User[];
  messages: ChatMessage[];
}
