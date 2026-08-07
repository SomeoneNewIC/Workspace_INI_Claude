import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProjectService } from './project.service';
import { IProjectRepository, ITaskRepository } from '@/database/repository.interface';
import { PrismaService } from '@/database/prisma.service';

describe('ProjectService', () => {
  let service: ProjectService;
  let mockRepository: jest.Mocked<IProjectRepository>;
  let mockTaskRepository: jest.Mocked<ITaskRepository>;

  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  const mockProjectId = '550e8400-e29b-41d4-a716-446655440001';

  const mockProject = {
    id: mockProjectId,
    userId: mockUserId,
    name: 'Test Project',
    description: 'Test Description',
    color: '#FF5733',
    status: 'ACTIVE',
    createdAt: new Date('2026-08-04'),
    updatedAt: new Date('2026-08-04'),
    archivedAt: null,
  };

  beforeEach(async () => {
    mockRepository = {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    mockTaskRepository = {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      search: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectService,
        {
          provide: 'PROJECT_REPOSITORY',
          useValue: mockRepository,
        },
        {
          provide: 'TASK_REPOSITORY',
          useValue: mockTaskRepository,
        },
        {
          provide: PrismaService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<ProjectService>(ProjectService);
  });

  describe('createProject', () => {
    it('should create project successfully', async () => {
      mockRepository.findFirst.mockResolvedValueOnce(null);
      mockRepository.create.mockResolvedValueOnce(mockProject);

      const result = await service.createProject(mockUserId, {
        name: 'Test Project',
        description: 'Test Description',
        color: '#FF5733',
      });

      expect(result.id).toEqual(mockProjectId);
      expect(result.name).toEqual('Test Project');
      expect(mockRepository.create).toHaveBeenCalled();
    });

    it('should throw ConflictException on duplicate name', async () => {
      mockRepository.findFirst.mockResolvedValueOnce(mockProject);

      await expect(
        service.createProject(mockUserId, {
          name: 'Test Project',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('getProject', () => {
    it('should get project successfully', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(mockProject);

      const result = await service.getProject(mockUserId, mockProjectId);

      expect(result.id).toEqual(mockProjectId);
      expect(result.name).toEqual('Test Project');
    });

    it('should throw NotFoundException when project does not exist', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(null);

      await expect(service.getProject(mockUserId, mockProjectId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('listProjects', () => {
    it('should list user projects', async () => {
      mockRepository.findMany.mockResolvedValueOnce([mockProject]);

      const result = await service.listProjects(mockUserId);

      expect(result).toHaveLength(1);
      expect(result[0].id).toEqual(mockProjectId);
      expect(mockRepository.findMany).toHaveBeenCalledWith(mockUserId);
    });

    it('should return empty list when user has no projects', async () => {
      mockRepository.findMany.mockResolvedValueOnce([]);

      const result = await service.listProjects(mockUserId);

      expect(result).toHaveLength(0);
    });
  });

  describe('updateProject', () => {
    it('should update project successfully', async () => {
      const updated = { ...mockProject, name: 'Updated Project' };
      mockRepository.findUnique.mockResolvedValueOnce(mockProject);
      mockRepository.findFirst.mockResolvedValueOnce(null);
      mockRepository.update.mockResolvedValueOnce(updated);

      const result = await service.updateProject(mockUserId, mockProjectId, {
        name: 'Updated Project',
      });

      expect(result.name).toEqual('Updated Project');
    });

    it('should throw NotFoundException if project does not exist', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(null);

      await expect(
        service.updateProject(mockUserId, mockProjectId, { name: 'Updated' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw ConflictException on duplicate name during update', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(mockProject);
      mockRepository.findFirst.mockResolvedValueOnce({
        ...mockProject,
        id: 'different-id',
      });

      await expect(
        service.updateProject(mockUserId, mockProjectId, { name: 'Duplicate Name' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('deleteProject', () => {
    it('should delete project (soft delete to archived)', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(mockProject);
      mockRepository.delete.mockResolvedValueOnce({
        ...mockProject,
        status: 'ARCHIVED',
        archivedAt: new Date(),
      });

      await service.deleteProject(mockUserId, mockProjectId);

      expect(mockRepository.delete).toHaveBeenCalledWith(mockUserId, mockProjectId);
    });

    it('should throw NotFoundException if project does not exist', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(null);

      await expect(service.deleteProject(mockUserId, mockProjectId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getProjectTasks', () => {
    it('should return tasks for a project', async () => {
      const mockTasks = [
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          userId: mockUserId,
          title: 'Task 1',
          projectId: mockProjectId,
          status: 'PENDING',
          priority: 'HIGH',
          description: undefined,
          dueDate: undefined,
          completedAt: undefined,
          tags: [],
          version: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: undefined,
        },
      ];

      mockRepository.findUnique.mockResolvedValueOnce(mockProject);
      mockTaskRepository.findMany.mockResolvedValueOnce(mockTasks);

      const result = await service.getProjectTasks(mockUserId, mockProjectId);

      expect(result).toHaveLength(1);
      expect(result[0].projectId).toEqual(mockProjectId);
    });

    it('should throw NotFoundException if project does not exist', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(null);

      await expect(service.getProjectTasks(mockUserId, mockProjectId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should return empty array when project has no tasks', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(mockProject);
      mockTaskRepository.findMany.mockResolvedValueOnce([]);

      const result = await service.getProjectTasks(mockUserId, mockProjectId);

      expect(result).toHaveLength(0);
    });
  });

  describe('getProjectStats', () => {
    it('should calculate project statistics correctly', async () => {
      const mockTasks = [
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          userId: mockUserId,
          title: 'Task 1',
          projectId: mockProjectId,
          status: 'COMPLETED',
          priority: 'HIGH',
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440003',
          userId: mockUserId,
          title: 'Task 2',
          projectId: mockProjectId,
          status: 'PENDING',
          priority: 'MEDIUM',
        },
      ];

      mockRepository.findUnique.mockResolvedValueOnce(mockProject);
      mockTaskRepository.findMany.mockResolvedValueOnce(mockTasks);

      const result = await service.getProjectStats(mockUserId, mockProjectId);

      expect(result.totalTasks).toEqual(2);
      expect(result.completedTasks).toEqual(1);
      expect(result.pendingTasks).toEqual(1);
      expect(result.completionPercentage).toEqual(50);
    });

    it('should return 0% completion for project with no tasks', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(mockProject);
      mockTaskRepository.findMany.mockResolvedValueOnce([]);

      const result = await service.getProjectStats(mockUserId, mockProjectId);

      expect(result.totalTasks).toEqual(0);
      expect(result.completedTasks).toEqual(0);
      expect(result.pendingTasks).toEqual(0);
      expect(result.completionPercentage).toEqual(0);
    });

    it('should throw NotFoundException if project does not exist', async () => {
      mockRepository.findUnique.mockResolvedValueOnce(null);

      await expect(service.getProjectStats(mockUserId, mockProjectId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
