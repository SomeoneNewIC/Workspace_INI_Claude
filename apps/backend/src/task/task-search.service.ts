import { Injectable, Inject } from '@nestjs/common';
import { ITaskRepository } from '@/database/repository.interface';
import { SearchQueryDto, SearchResultDto, TaskResponseDto } from './dto';

@Injectable()
export class TaskSearchService {
  constructor(
    @Inject('TASK_REPOSITORY') private repository: ITaskRepository,
  ) {}

  async search(userId: string, query: SearchQueryDto): Promise<SearchResultDto> {
    const result = await this.repository.search(userId, {
      search: query.search,
      status: query.status,
      priority: query.priority,
      projectId: query.projectId,
      tags: query.tags,
      page: query.page || 1,
      limit: query.limit || 10,
    });

    const data = result.items.map((t: any) => this.mapToResponse(t));
    const meta = {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
      hasNextPage: result.hasNextPage,
      hasPrevPage: result.hasPrevPage,
    };

    return { data, meta };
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
