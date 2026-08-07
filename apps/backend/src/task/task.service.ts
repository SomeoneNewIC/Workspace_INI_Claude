import { Injectable, ForbiddenException, NotFoundException, Inject, BadRequestException } from '@nestjs/common';
import { Priority } from '@prisma/client';
import { PrismaService } from '@/database/prisma.service';
import { ITaskRepository, IProjectRepository } from '@/database/repository.interface';
import { CreateTaskDto, UpdateTaskDto, TaskResponseDto } from './dto';

@Injectable()
export class TaskService {
  constructor(
    private prisma: PrismaService,
    @Inject('TASK_REPOSITORY') private repository: ITaskRepository,
    @Inject('PROJECT_REPOSITORY') private projectRepository: IProjectRepository,
  ) {}

  async createTask(userId: string, dto: CreateTaskDto): Promise<TaskResponseDto> {
    if (dto.projectId) {
      const project = await this.projectRepository.findUnique(userId, dto.projectId);
      if (!project) {
        throw new BadRequestException('Project not found or does not belong to this user');
      }
    }

    const task = await this.repository.create(userId, dto);
    return this.mapToResponse(task);
  }

  async getTask(userId: string, taskId: string): Promise<TaskResponseDto> {
    const task = await this.repository.findUnique(userId, taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return this.mapToResponse(task);
  }

  async getUserTasks(userId: string): Promise<TaskResponseDto[]> {
    const tasks = await this.repository.findMany(userId);
    return tasks.map(t => this.mapToResponse(t));
  }

  async updateTask(userId: string, taskId: string, dto: UpdateTaskDto): Promise<TaskResponseDto> {
    const task = await this.repository.findUnique(userId, taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (dto.projectId) {
      const project = await this.projectRepository.findUnique(userId, dto.projectId);
      if (!project) {
        throw new BadRequestException('Project not found or does not belong to this user');
      }
    }

    if (dto.status) {
      const isValidTransition = this.isValidStatusTransition(task.status, dto.status);
      if (!isValidTransition) {
        throw new BadRequestException(`Cannot transition from ${task.status} to ${dto.status}`);
      }
      if (dto.status === 'COMPLETED' && !dto.completedAt) {
        dto.completedAt = new Date();
      }
    }

    const updated = await this.repository.update(userId, taskId, dto);
    return this.mapToResponse(updated);
  }

  private isValidStatusTransition(currentStatus: string, newStatus: string): boolean {
    const validTransitions: Record<string, string[]> = {
      PENDING: ['IN_PROGRESS', 'COMPLETED'],
      IN_PROGRESS: ['COMPLETED', 'PENDING'],
      COMPLETED: ['IN_PROGRESS'],
    };

    return validTransitions[currentStatus]?.includes(newStatus) ?? false;
  }

  async completeTask(userId: string, taskId: string): Promise<TaskResponseDto> {
    const task = await this.repository.findUnique(userId, taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    const updated = await this.repository.update(userId, taskId, {
      status: 'COMPLETED',
      completedAt: new Date(),
    });

    return this.mapToResponse(updated);
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    const task = await this.repository.findUnique(userId, taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    await this.repository.delete(userId, taskId);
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
