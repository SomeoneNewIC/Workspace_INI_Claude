import { Test, TestingModule } from '@nestjs/testing';
import { NotificationService } from './notification.service';
import { PrismaService } from '@/database/prisma.service';

describe('NotificationService', () => {
  let service: NotificationService;
  let prisma: PrismaService;

  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  const mockTaskId = '550e8400-e29b-41d4-a716-446655440001';
  const mockProjectId = '550e8400-e29b-41d4-a716-446655440002';
  const mockNotificationId = '550e8400-e29b-41d4-a716-446655440003';

  const mockNotification = {
    id: mockNotificationId,
    userId: mockUserId,
    type: 'TASK_OVERDUE',
    status: 'UNREAD',
    title: 'Task Overdue',
    message: 'Your task is overdue',
    taskId: mockTaskId,
    projectId: null,
    data: null,
    readAt: null,
    createdAt: new Date('2026-08-04'),
    updatedAt: new Date('2026-08-04'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        {
          provide: PrismaService,
          useValue: {
            notification: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              updateMany: jest.fn(),
              delete: jest.fn(),
              count: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('createNotification', () => {
    it('should create notification successfully', async () => {
      (prisma.notification.create as jest.Mock).mockResolvedValueOnce(mockNotification);

      const result = await service.createNotification(mockUserId, {
        type: 'TASK_OVERDUE',
        title: 'Task Overdue',
        message: 'Your task is overdue',
        taskId: mockTaskId,
      });

      expect(result.id).toEqual(mockNotificationId);
      expect(result.status).toEqual('UNREAD');
      expect(result.type).toEqual('TASK_OVERDUE');
      expect(prisma.notification.create).toHaveBeenCalled();
    });

    it('should create notification with data', async () => {
      const notificationWithData = { ...mockNotification, data: { key: 'value' } };
      (prisma.notification.create as jest.Mock).mockResolvedValueOnce(notificationWithData);

      const result = await service.createNotification(mockUserId, {
        type: 'TASK_DUE_SOON',
        title: 'Task Due Soon',
        message: 'Your task is due soon',
        data: { key: 'value' },
      });

      expect(result.data).toEqual({ key: 'value' });
    });
  });

  describe('getUserNotifications', () => {
    it('should get user notifications', async () => {
      (prisma.notification.findMany as jest.Mock).mockResolvedValueOnce([mockNotification]);

      const result = await service.getUserNotifications(mockUserId);

      expect(result).toHaveLength(1);
      expect(result[0].id).toEqual(mockNotificationId);
      expect(prisma.notification.findMany).toHaveBeenCalledWith({
        where: { userId: mockUserId },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return empty list when no notifications', async () => {
      (prisma.notification.findMany as jest.Mock).mockResolvedValueOnce([]);

      const result = await service.getUserNotifications(mockUserId);

      expect(result).toHaveLength(0);
    });
  });

  describe('getUnreadNotifications', () => {
    it('should get unread notifications', async () => {
      (prisma.notification.findMany as jest.Mock).mockResolvedValueOnce([mockNotification]);

      const result = await service.getUnreadNotifications(mockUserId);

      expect(result).toHaveLength(1);
      expect(result[0].status).toEqual('UNREAD');
      expect(prisma.notification.findMany).toHaveBeenCalledWith({
        where: {
          userId: mockUserId,
          status: 'UNREAD',
        },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return empty list when no unread notifications', async () => {
      (prisma.notification.findMany as jest.Mock).mockResolvedValueOnce([]);

      const result = await service.getUnreadNotifications(mockUserId);

      expect(result).toHaveLength(0);
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      const readNotification = { ...mockNotification, status: 'READ', readAt: new Date() };
      (prisma.notification.findUnique as jest.Mock).mockResolvedValueOnce(mockNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValueOnce(readNotification);

      const result = await service.markAsRead(mockNotificationId, mockUserId);

      expect(result.status).toEqual('READ');
      expect(result.readAt).toBeDefined();
    });

    it('should throw error if notification not found', async () => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValueOnce(null);

      await expect(service.markAsRead(mockNotificationId, mockUserId)).rejects.toThrow(
        'Notification not found',
      );
    });

    it('should throw error on ownership mismatch', async () => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValueOnce(mockNotification);

      const otherUserId = '550e8400-e29b-41d4-a716-446655440999';
      await expect(service.markAsRead(mockNotificationId, otherUserId)).rejects.toThrow('Forbidden');
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all unread notifications as read', async () => {
      (prisma.notification.updateMany as jest.Mock).mockResolvedValueOnce({ count: 5 });

      const result = await service.markAllAsRead(mockUserId);

      expect(result).toEqual(5);
      expect(prisma.notification.updateMany).toHaveBeenCalledWith({
        where: {
          userId: mockUserId,
          status: 'UNREAD',
        },
        data: {
          status: 'READ',
          readAt: expect.any(Date),
        },
      });
    });

    it('should return 0 when no unread notifications', async () => {
      (prisma.notification.updateMany as jest.Mock).mockResolvedValueOnce({ count: 0 });

      const result = await service.markAllAsRead(mockUserId);

      expect(result).toEqual(0);
    });
  });

  describe('deleteNotification', () => {
    it('should delete notification', async () => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValueOnce(mockNotification);
      (prisma.notification.delete as jest.Mock).mockResolvedValueOnce(mockNotification);

      await service.deleteNotification(mockNotificationId, mockUserId);

      expect(prisma.notification.delete).toHaveBeenCalledWith({
        where: { id: mockNotificationId },
      });
    });

    it('should throw error if notification not found', async () => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValueOnce(null);

      await expect(service.deleteNotification(mockNotificationId, mockUserId)).rejects.toThrow(
        'Notification not found',
      );
    });

    it('should throw error on ownership mismatch', async () => {
      (prisma.notification.findUnique as jest.Mock).mockResolvedValueOnce(mockNotification);

      const otherUserId = '550e8400-e29b-41d4-a716-446655440999';
      await expect(service.deleteNotification(mockNotificationId, otherUserId)).rejects.toThrow(
        'Forbidden',
      );
    });
  });

  describe('getUnreadCount', () => {
    it('should get unread notification count', async () => {
      (prisma.notification.count as jest.Mock).mockResolvedValueOnce(3);

      const result = await service.getUnreadCount(mockUserId);

      expect(result).toEqual(3);
      expect(prisma.notification.count).toHaveBeenCalledWith({
        where: {
          userId: mockUserId,
          status: 'UNREAD',
        },
      });
    });

    it('should return 0 when no unread notifications', async () => {
      (prisma.notification.count as jest.Mock).mockResolvedValueOnce(0);

      const result = await service.getUnreadCount(mockUserId);

      expect(result).toEqual(0);
    });
  });
});
