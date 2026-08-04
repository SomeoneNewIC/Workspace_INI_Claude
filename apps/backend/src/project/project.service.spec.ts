import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ProjectService } from './project.service';
import { PrismaService } from '@/database/prisma.service';

describe('ProjectService', () => {
  let service: ProjectService;
  let prisma: PrismaService;

  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  const mockProjectId = '550e8400-e29b-41d4-a716-446655440001';
  const mockOtherUserId = '550e8400-e29b-41d4-a716-446655440002';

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
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectService,
        {
          provide: PrismaService,
          useValue: {
            project: {
              create: jest.fn(),
              findUnique: jest.fn(),
              findMany: jest.fn(),
              update: jest.fn(),
              findFirst: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<ProjectService>(ProjectService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('createProject', () => {
    it('should create project successfully', async () => {
      (prisma.project.findFirst as jest.Mock).mockResolvedValueOnce(null);
      (prisma.project.create as jest.Mock).mockResolvedValueOnce(mockProject);

      const result = await service.createProject(mockUserId, {
        name: 'Test Project',
        description: 'Test Description',
        color: '#FF5733',
      });

      expect(result.id).toEqual(mockProjectId);
      expect(result.name).toEqual('Test Project');
      expect(prisma.project.create).toHaveBeenCalled();
    });

    it('should throw ConflictException on duplicate name', async () => {
      (prisma.project.findFirst as jest.Mock).mockResolvedValueOnce(mockProject);

      await expect(
        service.createProject(mockUserId, {
          name: 'Test Project',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('getProject', () => {
    it('should get project successfully', async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValueOnce(mockProject);

      const result = await service.getProject(mockUserId, mockProjectId);

      expect(result.id).toEqual(mockProjectId);
      expect(result.name).toEqual('Test Project');
    });

    it('should throw NotFoundException when project does not exist', async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValueOnce(null);

      await expect(service.getProject(mockUserId, mockProjectId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException on ownership mismatch', async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValueOnce(mockProject);

      await expect(service.getProject(mockOtherUserId, mockProjectId)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('listProjects', () => {
    it('should list user projects', async () => {
      (prisma.project.findMany as jest.Mock).mockResolvedValueOnce([mockProject]);

      const result = await service.listProjects(mockUserId);

      expect(result).toHaveLength(1);
      expect(result[0].id).toEqual(mockProjectId);
      expect(prisma.project.findMany).toHaveBeenCalledWith({
        where: { userId: mockUserId, archivedAt: null },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('updateProject', () => {
    it('should update project successfully', async () => {
      const updated = { ...mockProject, name: 'Updated' };
      (prisma.project.findUnique as jest.Mock).mockResolvedValueOnce(mockProject);
      (prisma.project.findFirst as jest.Mock).mockResolvedValueOnce(null);
      (prisma.project.update as jest.Mock).mockResolvedValueOnce(updated);

      const result = await service.updateProject(mockUserId, mockProjectId, {
        name: 'Updated',
      });

      expect(result.name).toEqual('Updated');
    });

    it('should throw ForbiddenException on ownership mismatch during update', async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValueOnce(mockProject);

      await expect(
        service.updateProject(mockOtherUserId, mockProjectId, { name: 'Updated' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw ConflictException on duplicate name during update', async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValueOnce(mockProject);
      (prisma.project.findFirst as jest.Mock).mockResolvedValueOnce(mockProject);

      await expect(
        service.updateProject(mockUserId, mockProjectId, { name: 'Duplicate Name' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('deleteProject', () => {
    it('should delete project (soft delete)', async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValueOnce(mockProject);
      (prisma.project.update as jest.Mock).mockResolvedValueOnce({
        ...mockProject,
        status: 'ARCHIVED',
        archivedAt: new Date(),
      });

      await service.deleteProject(mockUserId, mockProjectId);

      expect(prisma.project.update).toHaveBeenCalledWith({
        where: { id: mockProjectId },
        data: {
          status: 'ARCHIVED',
          archivedAt: expect.any(Date),
        },
      });
    });

    it('should throw ForbiddenException on ownership mismatch during delete', async () => {
      (prisma.project.findUnique as jest.Mock).mockResolvedValueOnce(mockProject);

      await expect(service.deleteProject(mockOtherUserId, mockProjectId)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });
});
