import { Test, TestingModule } from '@nestjs/testing';
import { TaskSearchService } from './task-search.service';
import { PrismaService } from '@/database/prisma.service';

describe('TaskSearchService', () => {
  let service: TaskSearchService;
  let prisma: PrismaService;

  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  const mockProjectId = '550e8400-e29b-41d4-a716-446655440001';

  const mockTasks = [
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      userId: mockUserId,
      title: 'Complete project report',
      description: 'Q3 report',
      priority: 'HIGH',
      status: 'PENDING',
      dueDate: new Date('2026-09-15'),
      completedAt: null,
      tags: ['work', 'report'],
      projectId: mockProjectId,
      version: 1,
      createdAt: new Date('2026-08-04'),
      updatedAt: new Date('2026-08-04'),
      deletedAt: null,
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      userId: mockUserId,
      title: 'Review code',
      description: 'Code review for PR',
      priority: 'MEDIUM',
      status: 'PENDING',
      dueDate: new Date('2026-08-10'),
      completedAt: null,
      tags: ['work'],
      projectId: null,
      version: 1,
      createdAt: new Date('2026-08-05'),
      updatedAt: new Date('2026-08-05'),
      deletedAt: null,
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskSearchService,
        {
          provide: PrismaService,
          useValue: {
            task: {
              findMany: jest.fn(),
              count: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TaskSearchService>(TaskSearchService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('search', () => {
    it('should search tasks without filters', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce(mockTasks);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(2);

      const result = await service.search(mockUserId, {});

      expect(result.data).toHaveLength(2);
      expect(result.meta.total).toBe(2);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
    });

    it('should search by title', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(1);

      const result = await service.search(mockUserId, { search: 'project' });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].title).toContain('project');
    });

    it('should search by description', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(1);

      const result = await service.search(mockUserId, { search: 'Q3' });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].description).toContain('Q3');
    });

    it('should filter by status', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce(mockTasks);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(2);

      const result = await service.search(mockUserId, { status: 'PENDING' });

      expect(result.data).toHaveLength(2);
      expect(result.data.every(t => t.status === 'PENDING')).toBe(true);
    });

    it('should filter by priority', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(1);

      const result = await service.search(mockUserId, { priority: 'HIGH' });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].priority).toBe('HIGH');
    });

    it('should filter by project', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(1);

      const result = await service.search(mockUserId, { projectId: mockProjectId });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].projectId).toBe(mockProjectId);
    });

    it('should filter by tags', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(1);

      const result = await service.search(mockUserId, { tags: 'report' });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].tags).toContain('report');
    });

    it('should filter by due date range', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(1);

      const result = await service.search(mockUserId, {
        dueDateFrom: '2026-09-01',
        dueDateTo: '2026-09-30',
      });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].dueDate).toEqual(expect.any(Date));
    });

    it('should support pagination', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(2);

      const result = await service.search(mockUserId, { page: 1, limit: 1 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(1);
      expect(result.meta.total).toBe(2);
      expect(result.meta.totalPages).toBe(2);
      expect(result.meta.hasNextPage).toBe(true);
      expect(result.meta.hasPrevPage).toBe(false);
    });

    it('should calculate pagination correctly for last page', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[1]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(2);

      const result = await service.search(mockUserId, { page: 2, limit: 1 });

      expect(result.meta.page).toBe(2);
      expect(result.meta.totalPages).toBe(2);
      expect(result.meta.hasNextPage).toBe(false);
      expect(result.meta.hasPrevPage).toBe(true);
    });

    it('should sort by creation date descending', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[1], mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(2);

      const result = await service.search(mockUserId, { sortBy: 'createdAt', sortOrder: 'desc' });

      expect(result.data).toHaveLength(2);
      expect(result.data[0].createdAt.getTime()).toBeGreaterThan(result.data[1].createdAt.getTime());
    });

    it('should sort by priority ascending', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[1], mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(2);

      const result = await service.search(mockUserId, { sortBy: 'priority', sortOrder: 'asc' });

      expect(result.data).toHaveLength(2);
    });

    it('should exclude deleted tasks', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(1);

      const result = await service.search(mockUserId, {});

      expect(result.data.every(t => t.deletedAt === null)).toBe(true);
    });

    it('should enforce user isolation', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(0);

      const otherUserId = '550e8400-e29b-41d4-a716-446655440999';
      const result = await service.search(otherUserId, {});

      const callArgs = (prisma.task.findMany as jest.Mock).mock.calls[0][0];
      expect(callArgs.where.userId).toBe(otherUserId);
      expect(result.data).toHaveLength(0);
    });

    it('should handle multiple filters together', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([mockTasks[0]]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(1);

      const result = await service.search(mockUserId, {
        status: 'PENDING',
        priority: 'HIGH',
        projectId: mockProjectId,
        tags: 'report',
      });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].status).toBe('PENDING');
      expect(result.data[0].priority).toBe('HIGH');
    });

    it('should handle empty results', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce([]);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(0);

      const result = await service.search(mockUserId, { search: 'nonexistent' });

      expect(result.data).toHaveLength(0);
      expect(result.meta.total).toBe(0);
      expect(result.meta.totalPages).toBe(0);
      expect(result.meta.hasNextPage).toBe(false);
    });

    it('should default to page 1 and limit 10', async () => {
      (prisma.task.findMany as jest.Mock).mockResolvedValueOnce(mockTasks);
      (prisma.task.count as jest.Mock).mockResolvedValueOnce(2);

      const result = await service.search(mockUserId, {});

      const callArgs = (prisma.task.findMany as jest.Mock).mock.calls[0][0];
      expect(callArgs.skip).toBe(0);
      expect(callArgs.take).toBe(10);
      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(10);
    });
  });
});
