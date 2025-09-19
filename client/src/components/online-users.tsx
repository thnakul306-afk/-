import { Users, Circle } from 'lucide-react';
import { type User } from '@shared/schema';

interface OnlineUsersProps {
  users: User[];
  currentUsername?: string;
}

export function OnlineUsers({ users, currentUsername }: OnlineUsersProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-6">
        <h3 className="font-medium text-foreground mb-4 flex items-center">
          <Users className="h-4 w-4 mr-2" />
          ผู้ใช้ออนไลน์
        </h3>
        <div className="space-y-3">
          {users.map((user) => (
            <div key={user.id} className="flex items-center space-x-3" data-testid={`user-${user.id}`}>
              <Circle className="h-2 w-2 fill-green-500 text-green-500" />
              <div className={`text-sm ${user.username === currentUsername ? 'text-muted-foreground font-medium' : 'text-foreground'}`}>
                {user.username === currentUsername ? 'คุณ' : user.username}
              </div>
            </div>
          ))}
          {users.length === 0 && (
            <div className="text-sm text-muted-foreground text-center py-4">
              ไม่มีผู้ใช้ออนไลน์
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
