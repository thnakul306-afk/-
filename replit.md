# Real-Time Chat Application

## Overview

This is a modern real-time chat application built with React, Express, and WebSockets. The application allows users to create and join chat rooms using unique room codes, send text and voice messages, and see real-time user presence. The frontend uses shadcn/ui components for a polished user interface, while the backend handles WebSocket connections for real-time communication and supports both in-memory and database storage.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: React hooks and context for local state, TanStack Query for server state
- **Routing**: Wouter for client-side routing
- **Real-time Communication**: Native WebSocket API with custom hooks

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Real-time Communication**: WebSocket Server (ws library) for bidirectional communication
- **Storage Pattern**: Interface-based storage with both in-memory and database implementations
- **API Design**: RESTful endpoints for room creation, WebSocket for real-time features
- **Development Setup**: Hot reload with Vite integration in development mode

### Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless driver
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema generation
- **Fallback Storage**: In-memory storage implementation for development/testing

### Authentication and Authorization
- **Session-based**: No formal authentication system implemented
- **Room Access**: Users join rooms via unique generated room codes
- **User Identification**: Temporary user IDs generated per session

### Core Features
- **Room Management**: Create rooms with auto-generated codes (XXX-XXX-XXX format)
- **Real-time Messaging**: Text messages with support for voice message placeholders
- **User Presence**: Online/offline status tracking with real-time updates
- **Responsive Design**: Mobile-first design with collapsible sidebar
- **Message Types**: Support for text, voice (placeholder), and system messages

### WebSocket Message Protocol
The application uses a structured message protocol with the following message types:
- `join_room`: User joins a room with room data
- `new_message`: Real-time message broadcasting
- `user_joined`/`user_left`: User presence notifications
- `users_updated`: Real-time user list synchronization
- `error`: Error handling and user feedback

### Database Schema
- **Rooms**: Store room codes and creation timestamps
- **Users**: Track usernames, room associations, and online status
- **Messages**: Store message content, types (text/voice/system), and metadata

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection for serverless environments
- **drizzle-orm & drizzle-kit**: Type-safe ORM and migration tools
- **ws**: WebSocket server implementation for real-time communication
- **express**: Web application framework for API endpoints

### Frontend Dependencies
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight client-side routing
- **@radix-ui/***: Headless UI component primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Utility for managing component variants
- **react-hook-form**: Form handling and validation

### Development Dependencies
- **vite**: Fast build tool and development server
- **typescript**: Type safety and development experience
- **@replit/vite-plugin-***: Replit-specific development enhancements
- **esbuild**: Fast JavaScript bundler for production builds

### UI Component System
The application uses a comprehensive component library based on shadcn/ui, providing:
- Form components (Input, Textarea, Button, etc.)
- Layout components (Card, Separator, Tabs, etc.)
- Feedback components (Toast, Dialog, Alert, etc.)
- Navigation components (Sidebar, Sheet for mobile)