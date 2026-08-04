import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { NotificationService } from './notification.service';

interface AuthenticatedSocket {
  userId?: string;
  id: string;
  emit: (event: string, data: any) => void;
  on: (event: string, handler: (...args: any[]) => void) => void;
}

@WebSocketGateway({ cors: { origin: '*', credentials: true } })
export class NotificationGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private userSockets = new Map<string, Set<string>>();

  constructor(private notificationService: NotificationService) {}

  afterInit(server: Server) {
    // Gateway initialized
  }

  async handleConnection(client: AuthenticatedSocket & Socket) {
    // Client connected - wait for authentication
  }

  async handleDisconnect(client: AuthenticatedSocket & Socket) {
    if (client.userId) {
      this.removeUserSocket(client.userId, client.id);
    }
  }

  @SubscribeMessage('authenticate')
  async handleAuthenticate(client: AuthenticatedSocket & Socket, data: { userId: string }) {
    client.userId = data.userId;
    this.addUserSocket(data.userId, client.id);

    // Send unread count to client
    const unreadCount = await this.notificationService.getUnreadCount(data.userId);
    client.emit('unread-count', { count: unreadCount });
  }

  @SubscribeMessage('mark-as-read')
  async handleMarkAsRead(client: AuthenticatedSocket & Socket, data: { notificationId: string }) {
    if (!client.userId) {
      return;
    }

    try {
      await this.notificationService.markAsRead(data.notificationId, client.userId);
      const unreadCount = await this.notificationService.getUnreadCount(client.userId);
      client.emit('unread-count', { count: unreadCount });
    } catch (error) {
      client.emit('error', { message: 'Failed to mark as read' });
    }
  }

  @SubscribeMessage('mark-all-as-read')
  async handleMarkAllAsRead(client: AuthenticatedSocket & Socket) {
    if (!client.userId) {
      return;
    }

    try {
      await this.notificationService.markAllAsRead(client.userId);
      client.emit('unread-count', { count: 0 });
    } catch (error) {
      client.emit('error', { message: 'Failed to mark all as read' });
    }
  }

  private addUserSocket(userId: string, socketId: string) {
    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    this.userSockets.get(userId)!.add(socketId);
  }

  private removeUserSocket(userId: string, socketId: string) {
    const sockets = this.userSockets.get(userId);
    if (sockets) {
      sockets.delete(socketId);
      if (sockets.size === 0) {
        this.userSockets.delete(userId);
      }
    }
  }

  emitNotificationToUser(userId: string, notification: any) {
    const sockets = this.userSockets.get(userId);
    if (sockets) {
      sockets.forEach(socketId => {
        this.server.to(socketId).emit('notification', notification);
      });
    }
  }

  emitNotificationToAllUsers(notification: any) {
    this.server.emit('notification', notification);
  }

  getUserSocketCount(userId: string): number {
    return this.userSockets.get(userId)?.size || 0;
  }

  getTotalConnectedUsers(): number {
    return this.userSockets.size;
  }
}
