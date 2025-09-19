import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { LogOut, Menu, X } from 'lucide-react';
import { RoomControls } from '@/components/room-controls';
import { ChatMessages } from '@/components/chat-messages';
import { ChatInput } from '@/components/chat-input';
import { OnlineUsers } from '@/components/online-users';
import { useWebSocket } from '@/hooks/use-websocket';
import { useToast } from '@/hooks/use-toast';
import { type ChatMessage, type User, type RoomData } from '@shared/schema';

export default function ChatPage() {
  const [currentRoom, setCurrentRoom] = useState<string | null>(null);
  const [currentUsername, setCurrentUsername] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { toast } = useToast();

  const { isConnected, isConnecting, connect, disconnect, joinRoom, leaveRoom, sendChatMessage } = useWebSocket({
    onRoomJoined: (data: RoomData) => {
      setCurrentRoom(data.room.code);
      setMessages(data.messages);
      setUsers(data.users);
      setSidebarOpen(false); // Close sidebar on mobile after joining
      toast({
        title: "เข้าร่วมห้องสำเร็จ!",
        description: `คุณได้เข้าร่วมห้อง ${data.room.code} แล้ว`,
      });
    },
    onMessage: (message: ChatMessage) => {
      setMessages(prev => [...prev, message]);
    },
    onUserJoined: (user: User, systemMessage: string) => {
      setMessages(prev => [...prev, {
        id: `system-joined-${user.id}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
        content: systemMessage,
        type: 'system',
        userId: 'system',
        roomId: currentRoom || '',
        timestamp: new Date(),
        username: 'System'
      }]);
    },
    onUserLeft: (user: User, systemMessage: string) => {
      setMessages(prev => [...prev, {
        id: `system-left-${user.id}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
        content: systemMessage,
        type: 'system',
        userId: 'system',
        roomId: currentRoom || '',
        timestamp: new Date(),
        username: 'System'
      }]);
    },
    onUsersUpdated: (updatedUsers: User[]) => {
      setUsers(updatedUsers);
    },
    onError: (error: string) => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: error,
        variant: "destructive"
      });
    }
  });

  useEffect(() => {
    connect();
    return () => disconnect();
  }, []);

  const handleJoinRoom = (roomCode: string, username: string) => {
    setCurrentUsername(username);
    joinRoom(roomCode, username);
  };

  const handleLeaveRoom = () => {
    leaveRoom();
    setCurrentRoom(null);
    setCurrentUsername(null);
    setMessages([]);
    setUsers([]);
    toast({
      title: "ออกจากห้องแล้ว",
      description: "คุณได้ออกจากห้องแชทแล้ว",
    });
  };

  const handleSendMessage = (content: string, type: string = 'text') => {
    sendChatMessage(content, type);
  };

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      {/* Mobile Header */}
      <div className="md:hidden bg-background border-b border-border p-4 flex items-center justify-between fixed top-0 left-0 right-0 z-50">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(true)}
          data-testid="button-toggle-sidebar"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <h1 className="font-semibold text-foreground">แชทออนไลน์</h1>
        {currentRoom && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLeaveRoom}
            data-testid="button-leave-room-mobile"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" 
          onClick={() => setSidebarOpen(false)}
          data-testid="sidebar-overlay"
        />
      )}

      {/* Sidebar */}
      <div className={`
        bg-muted w-80 flex-shrink-0 border-r border-border flex flex-col 
        fixed md:relative z-50 h-full transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        mt-16 md:mt-0
      `}>
        {/* Mobile Close Button */}
        <div className="md:hidden p-4 flex justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(false)}
            data-testid="button-close-sidebar"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <RoomControls
          currentRoom={currentRoom}
          onlineCount={users.length}
          onJoinRoom={handleJoinRoom}
          isConnecting={isConnecting}
        />
        
        <OnlineUsers
          users={users}
          currentUsername={currentUsername || undefined}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col mt-16 md:mt-0">
        {currentRoom ? (
          <>
            {/* Chat Header */}
            <div className="bg-background border-b border-border p-4 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-foreground" data-testid="text-room-title">
                  ห้องแชท {currentRoom}
                </h2>
                <p className="text-sm text-muted-foreground flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  <span data-testid="text-header-online-count">{users.length}</span> คนออนไลน์
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLeaveRoom}
                className="hidden md:flex"
                data-testid="button-leave-room"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>

            {/* Chat Messages */}
            <ChatMessages
              messages={messages}
              currentUsername={currentUsername || undefined}
            />

            {/* Chat Input */}
            <ChatInput
              onSendMessage={handleSendMessage}
              disabled={!isConnected}
            />
          </>
        ) : (
          /* Welcome Screen */
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center max-w-md">
              <h2 className="text-2xl font-bold text-foreground mb-4">ยินดีต้อนรับสู่แชทออนไลน์</h2>
              <p className="text-muted-foreground mb-6">
                สร้างห้องใหม่หรือเข้าร่วมห้องที่มีอยู่แล้วเพื่อเริ่มการสนทนา
              </p>
              <Button
                variant="outline"
                onClick={() => setSidebarOpen(true)}
                className="md:hidden"
                data-testid="button-open-sidebar"
              >
                เริ่มต้นการแชท
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
