import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { INotificationRepository } from '@/database/repository.interface';

describe('NotificationService', () => {
  let service: NotificationService;
  let mockRepository: jest.Mocked<INotificationRepository>;

  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  const mockTaskId = '550e8400-e29b-41d4-a716-446655440001';
  const mockNotificationId = '550e8400-e29b-41d4-a716-446655440003';

  const mockNotification = {
    id: mockNotificationId,
    userId: mockUserId,
    type: 'TASK_OVERDUE',
    status: 'UNREAD',
    title: 'Task Overdue',
    message: 'Your task is overdue',
    data: null,
    taskId: mockTaskId,
    projectId: null,
    readAt: null,
    createdAt: new Date('2026-08-04'),
    updatedAt: new Date('2026-08-04'),
  };

  beforeEach(async () => {
    mockRepository = {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnread: jest.fn(),
      updateRead: jest.fn(),
      updateAllRead: jest.fn(),
      getUnreadCount: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        {
          provide: 'NOTIFICATION_REPOSITORY',
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);
  });

  describe('createNotification', () => {
    it('should create notification successfully', async () => {
      mockRepository.create.mockResolvedValueOnce(mockNotification);

      const result = await service.createNotification(mockUserId, {
        type: 'TASK_OVERDUE',
        title: 'Task Overdue',
        message: 'Your task is overdue',
        taskId: mockTaskId,
      });

      expect(result.id).toEqual(mockNotificationId);
      expect(result.status).toEqual('UNREAD');
      expect(result.type).toEqual('TASK_OVERDUE');
      expect(mockRepository.create).toHaveBeenCalled();
    });

    it('should create notification with project reference', async () => {
      const notificationWithProject = { ...mockNotification, projectId: 'proj-123' };
      mockRepository.create.mockResolvedValueOnce(notificationWithProject);

      const result = await service.createNotification(mockUserId, {
        type: 'PROJECT_ARCHIVED',
        title: 'Project Archived',
        message: 'Your project was archived',
        projectId: 'proj-123',
      });

      expect(result.projectId).toEqual('proj-123');
    });
  });

  describe('getUserNotifications', () => {
    it('should get user notifications', async () => {
      mockRepository.findMany.mockResolvedValueOnce([mockNotification]);

      const result = await service.getUserNotifications(mockUserId);

      expect(result).toHaveLength(1);
      expect(result[0].id).toEqual(mockNotificationId);
      expect(mockRepository.findMany).toHaveBeenCalledWith(mockUserId);
    });

    it('should return empty list when no notifications', async () => {
      mockRepository.findMany.mockResolvedValueOnce([]);

      const result = await service.getUserNotifications(mockUserId);

      expect(result).toHaveLength(0);
    });
  });

  describe('getUnreadNotifications', () => {
    it('should get unread notifications', async () => {
      mockRepository.findUnread.mockResolvedValueOnce([mockNotification]);

      const result = await service.getUnreadNotifications(mockUserId);

      expect(result).toHaveLength(1);
      expect(result[0].status).toEqual('UNREAD');
      expect(mockRepository.findUnread).toHaveBeenCalledWith(mockUserId);
    });

    it('should return empty list when no unread notifications', async () => {
      mockRepository.findUnread.mockResolvedValueOnce([]);

      const result = await service.getUnreadNotifications(mockUserId);

      expect(result).toHaveLength(0);
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      const readNotification = { ...mockNotification, status: 'READ', readAt: new Date() };
      mockRepository.updateRead.mockResolvedValueOnce(readNotification);

      const result = await service.markAsRead(mockNotificationId, mockUserId);

      expect(result.status).toEqual('READ');
      expect(result.readAt).toBeDefined();
    });

    it('should throw NotFoundException if notification not found', async () => {
      mockRepository.updateRead.mockResolvedValueOnce(null);

      await expect(service.markAsRead(mockNotificationId, mockUserId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all unread notifications as read', async () => {
      mockRepository.updateAllRead.mockResolvedValueOnce({ count: 5 });

      const result = await service.markAllAsRead(mockUserId);

      expect(result).toEqual(5);
      expect(mockRepository.updateAllRead).toHaveBeenCalledWith(mockUserId);
    });

    it('should return 0 when no unread notifications', async () => {
      mockRepository.updateAllRead.mockResolvedValueOnce({ count: 0 });

      const result = await service.markAllAsRead(mockUserId);

      expect(result).toEqual(0);
    });
  });

  describe('deleteNotification', () => {
    it('should delete notification', async () => {
      mockRepository.findMany.mockResolvedValueOnce([mockNotification]);
      mockRepository.delete.mockResolvedValueOnce(mockNotification);

      await service.deleteNotification(mockNotificationId, mockUserId);

      expect(mockRepository.delete).toHaveBeenCalledWith(mockUserId, mockNotificationId);
    });

    it('should throw NotFoundException if notification not found', async () => {
      mockRepository.findMany.mockResolvedValueOnce([]);

      await expect(service.deleteNotification(mockNotificationId, mockUserId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getUnreadCount', () => {
    it('should get unread notification count', async () => {
      mockRepository.getUnreadCount.mockResolvedValueOnce(3);

      const result = await service.getUnreadCount(mockUserId);

      expect(result).toEqual(3);
      expect(mockRepository.getUnreadCount).toHaveBeenCalledWith(mockUserId);
    });

    it('should return 0 when no unread notifications', async () => {
      mockRepository.getUnreadCount.mockResolvedValueOnce(0);

      const result = await service.getUnreadCount(mockUserId);

      expect(result).toEqual(0);
    });
  });
});
