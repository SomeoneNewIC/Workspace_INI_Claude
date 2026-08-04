import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { SearchQueryDto, SearchResultDto, PaginationMetaDto, TaskResponseDto } from './dto';

@Injectable()
export class TaskSearchService {
  constructor(private prisma: PrismaService) {}

  async search(userId: string, query: SearchQueryDto): Promise<SearchResultDto> {
    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

    const where = this.buildWhereClause(userId, query);
    const orderBy = this.buildOrderByClause(query);

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    const data = tasks.map(t => this.mapToResponse(t));
    const meta = this.buildMeta(page, limit, total);

    return { data, meta };
  }

  private buildWhereClause(userId: string, query: SearchQueryDto): any {
    const conditions: any[] = [
      {
        userId,
        deletedAt: null,
      },
    ];

    if (query.search) {
      const searchTerm = query.search.toLowerCase();
      conditions.push({
        OR: [
          { title: { contains: searchTerm, mode: 'insensitive' } },
          { description: { contains: searchTerm, mode: 'insensitive' } },
          { tags: { hasSome: [searchTerm] } },
        ],
      });
    }

    if (query.status) {
      conditions.push({ status: query.status });
    }

    if (query.priority) {
      conditions.push({ priority: query.priority });
    }

    if (query.projectId) {
      conditions.push({ projectId: query.projectId });
    }

    if (query.tags) {
      const tags = query.tags.split(',').map(t => t.trim());
      conditions.push({ tags: { hasSome: tags } });
    }

    if (query.dueDateFrom || query.dueDateTo) {
      const dueDate: any = {};
      if (query.dueDateFrom) {
        dueDate.gte = new Date(query.dueDateFrom);
      }
      if (query.dueDateTo) {
        dueDate.lte = new Date(query.dueDateTo);
      }
      conditions.push({ dueDate });
    }

    return conditions.length === 1
      ? conditions[0]
      : {
          AND: conditions,
        };
  }

  private buildOrderByClause(query: SearchQueryDto): any {
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = (query.sortOrder || 'desc') as 'asc' | 'desc';

    return {
      [sortBy]: sortOrder,
    };
  }

  private buildMeta(page: number, limit: number, total: number): PaginationMetaDto {
    const totalPages = Math.ceil(total / limit);
    return {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  private mapToResponse(task: any): TaskResponseDto {
    return {
      id: task.id,
      userId: task.userId,
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
      completedAt: task.completedAt,
      tags: task.tags,
      projectId: task.projectId,
      version: task.version,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      deletedAt: task.deletedAt,
    };
  }
}
