import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { INotificationRepository } from '@/database/repository.interface';
import { CreateNotificationDto, NotificationResponseDto } from './dto';

@Injectable()
export class NotificationService {
  constructor(
    @Inject('NOTIFICATION_REPOSITORY') private repository: INotificationRepository,
  ) {}

  async createNotification(
    userId: string,
    dto: CreateNotificationDto,
  ): Promise<NotificationResponseDto> {
    const notification = await this.repository.create(userId, {
      type: dto.type,
      title: dto.title,
      message: dto.message,
      data: dto.data,
      taskId: dto.taskId,
      projectId: dto.projectId,
    });

    return this.mapToResponse(notification);
  }

  async getUserNotifications(userId: string): Promise<NotificationResponseDto[]> {
    const notifications = await this.repository.findMany(userId);
    return notifications.map(n => this.mapToResponse(n));
  }

  async getUnreadNotifications(userId: string): Promise<NotificationResponseDto[]> {
    const notifications = await this.repository.findUnread(userId);
    return notifications.map(n => this.mapToResponse(n));
  }

  async markAsRead(notificationId: string, userId: string): Promise<NotificationResponseDto> {
    const updated = await this.repository.updateRead(userId, notificationId);

    if (!updated) {
      throw new NotFoundException('Notification not found');
    }

    return this.mapToResponse(updated);
  }

  async markAllAsRead(userId: string): Promise<number> {
    const result = await this.repository.updateAllRead(userId);
    return result.count;
  }

  async deleteNotification(notificationId: string, userId: string): Promise<void> {
    const notifications = await this.repository.findMany(userId);
    const notification = notifications.find((n) => n.id === notificationId);

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    await this.repository.delete(userId, notificationId);
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.repository.getUnreadCount(userId);
  }

  private mapToResponse(notification: any): NotificationResponseDto {
    return {
      id: notification.id,
      userId: notification.userId,
      type: notification.type,
      status: notification.status,
      title: notification.title,
      message: notification.message,
      data: notification.data,
      taskId: notification.taskId,
      projectId: notification.projectId,
      readAt: notification.readAt,
      createdAt: notification.createdAt,
      updatedAt: notification.updatedAt,
    };
  }
}
