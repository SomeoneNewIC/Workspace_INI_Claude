import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { TaskService } from './task.service';
import { PrismaService } from '@/database/prisma.service';

describe('TaskService', () => {
  let service: TaskService;
  let prisma: PrismaService;

  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  const mockTaskId = '550e8400-e29b-41d4-a716-446655440001';
  const mockOtherUserId = '550e8400-e29b-41d4-a716-446655440002';

  const mockTask = {
    id: mockTaskId,
    userId: mockUserId,
    title: 'Test Task',
    description: 'Test Description',
    priority: 'MEDIUM',
    status: 'PENDING',
    dueDate: new Date('2026-09-04'),
    completedAt: null,
    tags: ['tag1', 'tag2'],
    projectId: null,
    version: 1,
    createdAt: new Date('2026-08-04'),
    updatedAt: new Date('2026-08-04'),
    deletedAt: null,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskService,
        {
          provide: PrismaService,
          useValue: {
            task: {
              create: jest.fn(),
              findUnique: jest.fn(),
              findMany: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TaskService>(TaskService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('createTask', () => {
    it('should create task successfully', async () => {
      (prisma.task.create as jest.Mock).mockResolvedValueOnce(mockTask);

      const result = await service.createTask(mockUserId, {
        title: 'Test Task',
        description: 'Test Description',
      });

      expect(result.id).toEqual(mockTaskId);
      expect(result.title).toEqual('Test Task');
      expect(prisma.task.create).toHaveBeenCalled();
    });

    it('should create task with priority', async () => {
      const taskWithPriority = { ...mockTask, priority: 'HIGH' };
      (prisma.task.create as jest.Mock).mockResolvedValueOnce(taskWithPriority);

      const result = await service.createTask(mockUserId, {
        title: 'High Priority Task',
        priority: 'HIGH',
      });

      expect(result.priority).toEqual('HIGH');
    });

    it('should create task with default MEDIUM priority', async () => {
      (prisma.task.create as jest.Mock).mockResolvedValueOnce(mockTask);

      const result = await service.createTask(mockUserId, {
        title: 'Test Task',
      });

      expect(result.priority).toEqual('MEDIUM');
    });
  });

  describe('getTask', () => {
    it('should get task successfully', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(mockTask);

      const result = await service.getTask(mockUserId, mockTaskId);

      expect(result.id).toEqual(mockTaskId);
      expect(result.title).toEqual('Test Task');
    });

    it('should throw NotFoundException when task does not exist', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(null);

      await expect(service.getTask(mockUserId, mockTaskId)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException on ownership mismatch', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(mockTask);

      await expect(service.getTask(mockOtherUserId, mockTaskId)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('getUserTasks', () => {
    it('should list user tasks', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTask]);

      const result = await service.getUserTasks(mockUserId);

      expect(result).toHaveLength(1);
      expect(result[0].id).toEqual(mockTaskId);
      expect(prisma.task.findMany).toHaveBeenCalledWith({
        where: { userId: mockUserId, deletedAt: null },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should return empty list when user has no tasks', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([]);

      const result = await service.getUserTasks(mockUserId);

      expect(result).toHaveLength(0);
    });
  });

  describe('updateTask', () => {
    it('should update task successfully', async () => {
      const updated = { ...mockTask, title: 'Updated Task' };
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(mockTask);
      (prisma.task.update as jest.Mock).mockResolvedValueOnce(updated);

      const result = await service.updateTask(mockUserId, mockTaskId, {
        title: 'Updated Task',
      });

      expect(result.title).toEqual('Updated Task');
    });

    it('should throw ForbiddenException on ownership mismatch during update', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(mockTask);

      await expect(
        service.updateTask(mockOtherUserId, mockTaskId, { title: 'Updated' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if task does not exist', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(null);

      await expect(
        service.updateTask(mockUserId, mockTaskId, { title: 'Updated' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('completeTask', () => {
    it('should complete task successfully', async () => {
      const completed = { ...mockTask, status: 'COMPLETED', completedAt: new Date() };
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(mockTask);
      (prisma.task.update as jest.Mock).mockResolvedValueOnce(completed);

      const result = await service.completeTask(mockUserId, mockTaskId);

      expect(result.status).toEqual('COMPLETED');
      expect(result.completedAt).toBeDefined();
    });

    it('should throw ForbiddenException on ownership mismatch during complete', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(mockTask);

      await expect(service.completeTask(mockOtherUserId, mockTaskId)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw NotFoundException if task does not exist', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(null);

      await expect(service.completeTask(mockUserId, mockTaskId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('deleteTask', () => {
    it('should delete task (soft delete)', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(mockTask);
      (prisma.task.update as jest.Mock).mockResolvedValueOnce({
        ...mockTask,
        deletedAt: new Date(),
      });

      await service.deleteTask(mockUserId, mockTaskId);

      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: mockTaskId },
        data: {
          deletedAt: expect.any(Date),
        },
      });
    });

    it('should throw ForbiddenException on ownership mismatch during delete', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(mockTask);

      await expect(service.deleteTask(mockOtherUserId, mockTaskId)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw NotFoundException if task does not exist', async () => {
      (prisma.task.findUnique as jest.Mock).mockResolvedValueOnce(null);

      await expect(service.deleteTask(mockUserId, mockTaskId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
