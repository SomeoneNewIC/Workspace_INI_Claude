import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProjectService } from './project.service';
import { IProjectRepository } from '@/database/repository.interface';
import { PrismaService } from '@/database/prisma.service';

describe('ProjectService', () => {
  let service: ProjectService;
  let mockRepository: jest.Mocked<IProjectRepository>;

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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectService,
        {
          provide: 'PROJECT_REPOSITORY',
          useValue: mockRepository,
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
});
