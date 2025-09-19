import { useEffect, useRef } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { type ChatMessage } from '@shared/schema';

interface ChatMessagesProps {
  messages: ChatMessage[];
  currentUsername?: string;
}

export function ChatMessages({ messages, currentUsername }: ChatMessagesProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString('th-TH', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getInitials = (username: string) => {
    return username.slice(0, 2).toUpperCase();
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4" data-testid="chat-messages">
      {messages.map((message) => {
        const isOwn = message.username === currentUsername;
        const isSystem = message.type === 'system';

        if (isSystem) {
          return (
            <div key={message.id} className="flex justify-center" data-testid={`message-system-${message.id}`}>
              <div className="bg-muted px-3 py-1 rounded-full">
                <span className="text-xs text-muted-foreground">{message.content}</span>
              </div>
            </div>
          );
        }

        return (
          <div 
            key={message.id} 
            className={`flex items-start space-x-3 ${isOwn ? 'flex-row-reverse space-x-reverse' : ''}`}
            data-testid={`message-${message.id}`}
          >
            <Avatar className="w-8 h-8 flex-shrink-0">
              <AvatarFallback className={isOwn ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}>
                {isOwn ? 'ME' : getInitials(message.username)}
              </AvatarFallback>
            </Avatar>
            
            <div className={`flex-1 ${isOwn ? 'flex flex-col items-end' : ''}`}>
              <div className={`flex items-center space-x-2 mb-1 ${isOwn ? 'flex-row-reverse space-x-reverse' : ''}`}>
                <span className="text-sm font-medium text-foreground">
                  {isOwn ? 'คุณ' : message.username}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatTime(message.timestamp)}
                </span>
              </div>
              
              <div className={`p-3 rounded-lg max-w-[70%] ${
                isOwn 
                  ? 'bg-primary text-primary-foreground ml-auto' 
                  : 'bg-muted text-foreground'
              }`}>
                {message.type === 'voice' ? (
                  <div className="flex items-center space-x-3">
                    <button className="p-1 hover:bg-black/10 rounded-full transition-colors">
                      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                      </svg>
                    </button>
                    <div className="flex-1 h-2 bg-black/20 rounded-full">
                      <div className="h-2 bg-current rounded-full w-1/3"></div>
                    </div>
                    <span className="text-xs opacity-75">0:08</span>
                  </div>
                ) : (
                  <p className="text-sm">{message.content}</p>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}
