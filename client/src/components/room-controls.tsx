import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Plus, LogIn, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

interface RoomControlsProps {
  currentRoom: string | null;
  onlineCount: number;
  onJoinRoom: (roomCode: string, username: string) => void;
  isConnecting: boolean;
}

export function RoomControls({ currentRoom, onlineCount, onJoinRoom, isConnecting }: RoomControlsProps) {
  const [roomCode, setRoomCode] = useState('');
  const [username, setUsername] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();

  const generateRoomCode = (): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      if (i < 2) result += '-';
    }
    return result;
  };

  const handleCreateRoom = async () => {
    if (!username.trim()) {
      toast({
        title: "กรุณาใส่ชื่อผู้ใช้",
        description: "กรุณาใส่ชื่อผู้ใช้ก่อนสร้างห้อง",
        variant: "destructive"
      });
      return;
    }

    try {
      setIsCreating(true);
      const response = await apiRequest('POST', '/api/rooms');
      const room = await response.json();
      
      toast({
        title: "สร้างห้องสำเร็จ!",
        description: `รหัสห้อง: ${room.code}`,
      });
      
      // Auto-join the created room
      onJoinRoom(room.code, username.trim());
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถสร้างห้องได้",
        variant: "destructive"
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = () => {
    if (!roomCode.trim()) {
      toast({
        title: "กรุณาใส่รหัสห้อง",
        description: "กรุณาใส่รหัสห้องที่ต้องการเข้าร่วม",
        variant: "destructive"
      });
      return;
    }

    if (!username.trim()) {
      toast({
        title: "กรุณาใส่ชื่อผู้ใช้",
        description: "กรุณาใส่ชื่อผู้ใช้ก่อนเข้าร่วมห้อง",
        variant: "destructive"
      });
      return;
    }

    onJoinRoom(roomCode.trim().toUpperCase(), username.trim());
    setRoomCode('');
  };

  return (
    <div className="p-6 border-b border-border">
      <h1 className="text-xl font-bold text-foreground mb-6 hidden md:block">แชทออนไลน์</h1>
      
      {/* Username Input */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-foreground mb-2">ชื่อผู้ใช้</label>
        <Input
          type="text"
          placeholder="ใส่ชื่อผู้ใช้"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="text-center"
          disabled={!!currentRoom}
          data-testid="input-username"
        />
      </div>

      {/* Create Room Section */}
      <div className="mb-6">
        <h3 className="font-medium text-foreground mb-3">สร้างห้องใหม่</h3>
        <Button 
          onClick={handleCreateRoom}
          disabled={isCreating || isConnecting || !!currentRoom}
          className="w-full"
          data-testid="button-create-room"
        >
          <Plus className="mr-2 h-4 w-4" />
          {isCreating ? 'กำลังสร้าง...' : 'สร้างห้องแชท'}
        </Button>
      </div>

      {/* Join Room Section */}
      <div className="mb-4">
        <h3 className="font-medium text-foreground mb-3">เข้าร่วมห้อง</h3>
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="รหัสห้อง"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            className="flex-1 text-center font-mono tracking-wider"
            disabled={isConnecting || !!currentRoom}
            data-testid="input-room-code"
          />
          <Button 
            onClick={handleJoinRoom}
            disabled={isConnecting || !!currentRoom}
            variant="secondary"
            data-testid="button-join-room"
          >
            <LogIn className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Current Room */}
      {currentRoom && (
        <Card className="p-3">
          <div className="text-sm text-muted-foreground mb-1">ห้องปัจจุบัน</div>
          <div className="font-mono text-lg font-semibold text-foreground tracking-wider" data-testid="text-current-room">
            {currentRoom}
          </div>
          <div className="text-xs text-muted-foreground mt-1 flex items-center">
            <Users className="h-3 w-3 mr-1" />
            <span data-testid="text-online-count">{onlineCount}</span> คนออนไลน์
          </div>
        </Card>
      )}
    </div>
  );
}
