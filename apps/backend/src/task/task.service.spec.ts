import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { TaskService } from './task.service';
import { ITaskRepository, IProjectRepository } from '@/database/repository.interface';
import { PrismaService } from '@/database/prisma.service';

describe('TaskService', () => {
  let service: TaskService;
  let mockRepository: jest.Mocked<ITaskRepository>;
  let mockProjectRepository: jest.Mocked<IProjectRepository>;

  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  const mockTaskId = '550e8400-e29b-41d4-a716-446655440001';
  const mockOtherUserId = '550e8400-e29b-41d4-a716-446655440002';
  const mockProjectId = '550e8400-e29b-41d4-a716-446655440003';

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
    mockRepository = {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      search: jest.fn(),
    };

    mockProjectRepository = {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskService,
        {
          provide: 'TASK_REPOSITORY',
          useValue: mockRepository,
        },
        {
          provide: 'PROJECT_REPOSITORY',
          useValue: mockProjectRepository,
        },
        {
          provide: PrismaService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<TaskService>(TaskService);
  });

  describe('createTask', () => {
    it('should create task successfully', async () => {
      mockRepository.create.mockResolvedValueOnce(mockTask);

      const result = await service.createTask(mockUserId, {
        title: 'Test Task',
        description: 'Test Description',
      });

      expect(result.id).toEqual(mockTaskId);
      expect(result.title).toEqual('Test Task');
      expect(mockRepository.create).toHaveBeenCalled();
    });

    it('should create task with priority', async () => {
      const taskWithPriority = { ...mockTask, priority: 'HIGH' };
      mockRepository.create.mockResolvedValueOnce(taskWithPriority);

      const result = await service.createTask(mockUserId, {
        title: 'High Priority Task',
        priority: 'HIGH',
      });

      expect(result.priority).toEqual('HIGH');
    });

    it('should create task with default MEDIUM priority', async () => {
      mockRepository.create.mockResolvedValueOnce(mockTask);

      const result = await service.createTask(mockUserId, {
        title: 'Test Task',
      });

      expect(result.priority).toEqual('MEDIUM');
    });

    it('should validate project ownership when projectId provided', async () => {
      const mockProject = { id: mockProjectId, userId: mockUserId, name: 'Test Project' };
      const taskWithProject = { ...mockTask, projectId: mockProjectId };
      mockProjectRepository.findUnique.mockResolvedValueOnce(mockProject);
      mockRepository.create.mockResolvedValueOnce(taskWithProject);

      const result = await service.createTask(mockUserId, {
        title: 'Task in Project',
        projectId: mockProjectId,
      });

      expect(result.projectId).toEqual(mockProjectId);
      expect(mockProjectRepository.findUnique).toHaveBeenCalledWith(mockUserId, mockProjectId);
    });

    it('should throw BadRequestException if project does not exist', async () => {
      mockProjectRepository.findUnique.mockResolvedValueOnce(null);

      await expect(
        service.createTask(mockUserId, {
          title: 'Task in Project',
          projectId: mockProjectId,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getTask', () => {
    it('should get task successfully', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(mockTask);

      const result = await service.getTask(mockUserId, mockTaskId);

      expect(result.id).toEqual(mockTaskId);
      expect(result.title).toEqual('Test Task');
    });

    it('should throw NotFoundException when task does not exist', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(null);

      await expect(service.getTask(mockUserId, mockTaskId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getUserTasks', () => {
    it('should list user tasks', async () => {
      mockRepository.findMany.mockResolvedValueOnce([mockTask]);

      const result = await service.getUserTasks(mockUserId);

      expect(result).toHaveLength(1);
      expect(result[0].id).toEqual(mockTaskId);
      expect(mockRepository.findMany).toHaveBeenCalledWith(mockUserId);
    });

    it('should return empty list when user has no tasks', async () => {
      mockRepository.findMany.mockResolvedValueOnce([]);

      const result = await service.getUserTasks(mockUserId);

      expect(result).toHaveLength(0);
    });
  });

  describe('updateTask', () => {
    it('should update task successfully', async () => {
      const updated = { ...mockTask, title: 'Updated Task' };
      mockRepository.findUnique.mockResolvedValueOnce(mockTask);
      mockRepository.update.mockResolvedValueOnce(updated);

      const result = await service.updateTask(mockUserId, mockTaskId, {
        title: 'Updated Task',
      });

      expect(result.title).toEqual('Updated Task');
    });

    it('should throw NotFoundException if task does not exist', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(null);

      await expect(
        service.updateTask(mockUserId, mockTaskId, { title: 'Updated' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should validate project ownership when projectId provided in update', async () => {
      const mockProject = { id: mockProjectId, userId: mockUserId, name: 'Test Project' };
      const updated = { ...mockTask, projectId: mockProjectId };
      mockRepository.findUnique.mockResolvedValueOnce(mockTask);
      mockProjectRepository.findUnique.mockResolvedValueOnce(mockProject);
      mockRepository.update.mockResolvedValueOnce(updated);

      const result = await service.updateTask(mockUserId, mockTaskId, {
        projectId: mockProjectId,
      });

      expect(result.projectId).toEqual(mockProjectId);
      expect(mockProjectRepository.findUnique).toHaveBeenCalledWith(mockUserId, mockProjectId);
    });

    it('should throw BadRequestException if project does not exist during update', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(mockTask);
      mockProjectRepository.findUnique.mockResolvedValueOnce(null);

      await expect(
        service.updateTask(mockUserId, mockTaskId, {
          projectId: mockProjectId,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('completeTask', () => {
    it('should complete task successfully', async () => {
      const completed = { ...mockTask, status: 'COMPLETED', completedAt: new Date() };
      mockRepository.findUnique.mockResolvedValueOnce(mockTask);
      mockRepository.update.mockResolvedValueOnce(completed);

      const result = await service.completeTask(mockUserId, mockTaskId);

      expect(result.status).toEqual('COMPLETED');
      expect(result.completedAt).toBeDefined();
    });

    it('should throw NotFoundException if task does not exist', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(null);

      await expect(service.completeTask(mockUserId, mockTaskId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('deleteTask', () => {
    it('should delete task (soft delete)', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(mockTask);
      mockRepository.delete.mockResolvedValueOnce({
        ...mockTask,
        deletedAt: new Date(),
      });

      await service.deleteTask(mockUserId, mockTaskId);

      expect(mockRepository.delete).toHaveBeenCalledWith(mockUserId, mockTaskId);
    });

    it('should throw NotFoundException if task does not exist', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(null);

      await expect(service.deleteTask(mockUserId, mockTaskId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateTask - Status Transitions', () => {
    it('should transition from PENDING to IN_PROGRESS', async () => {
      const inProgress = { ...mockTask, status: 'IN_PROGRESS' };
      mockRepository.findUnique.mockResolvedValueOnce(mockTask);
      mockRepository.update.mockResolvedValueOnce(inProgress);

      const result = await service.updateTask(mockUserId, mockTaskId, {
        status: 'IN_PROGRESS',
      });

      expect(result.status).toEqual('IN_PROGRESS');
    });

    it('should transition from IN_PROGRESS to COMPLETED', async () => {
      const inProgressTask = { ...mockTask, status: 'IN_PROGRESS' };
      const completed = { ...inProgressTask, status: 'COMPLETED', completedAt: new Date() };
      mockRepository.findUnique.mockResolvedValueOnce(inProgressTask);
      mockRepository.update.mockResolvedValueOnce(completed);

      const result = await service.updateTask(mockUserId, mockTaskId, {
        status: 'COMPLETED',
      });

      expect(result.status).toEqual('COMPLETED');
    });

    it('should transition from IN_PROGRESS back to PENDING', async () => {
      const inProgressTask = { ...mockTask, status: 'IN_PROGRESS' };
      const pending = { ...inProgressTask, status: 'PENDING' };
      mockRepository.findUnique.mockResolvedValueOnce(inProgressTask);
      mockRepository.update.mockResolvedValueOnce(pending);

      const result = await service.updateTask(mockUserId, mockTaskId, {
        status: 'PENDING',
      });

      expect(result.status).toEqual('PENDING');
    });

    it('should transition from COMPLETED to IN_PROGRESS', async () => {
      const completed = { ...mockTask, status: 'COMPLETED' };
      const inProgress = { ...completed, status: 'IN_PROGRESS' };
      mockRepository.findUnique.mockResolvedValueOnce(completed);
      mockRepository.update.mockResolvedValueOnce(inProgress);

      const result = await service.updateTask(mockUserId, mockTaskId, {
        status: 'IN_PROGRESS',
      });

      expect(result.status).toEqual('IN_PROGRESS');
    });

    it('should reject invalid transition from PENDING to COMPLETED without IN_PROGRESS', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(mockTask);

      await expect(
        service.updateTask(mockUserId, mockTaskId, {
          status: 'COMPLETED',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject invalid transition from COMPLETED back to PENDING', async () => {
      const completed = { ...mockTask, status: 'COMPLETED' };
      mockRepository.findUnique.mockResolvedValueOnce(completed);

      await expect(
        service.updateTask(mockUserId, mockTaskId, {
          status: 'PENDING',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
