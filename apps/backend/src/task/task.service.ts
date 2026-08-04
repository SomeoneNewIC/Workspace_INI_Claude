import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Priority } from '@prisma/client';
import { PrismaService } from '@/database/prisma.service';
import { CreateTaskDto, UpdateTaskDto, TaskResponseDto } from './dto';

@Injectable()
export class TaskService {
  constructor(private prisma: PrismaService) {}

  async createTask(userId: string, dto: CreateTaskDto): Promise<TaskResponseDto> {
    const task = await this.prisma.task.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description,
        priority: (dto.priority as Priority) || Priority.MEDIUM,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        tags: dto.tags || [],
      },
    });

    return this.mapToResponse(task);
  }

  async getTask(userId: string, taskId: string): Promise<TaskResponseDto> {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    this.verifyOwnership(task.userId, userId);

    return this.mapToResponse(task);
  }

  async getUserTasks(userId: string): Promise<TaskResponseDto[]> {
    const tasks = await this.prisma.task.findMany({
      where: {
        userId,
        deletedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });

    return tasks.map(t => this.mapToResponse(t));
  }

  async updateTask(userId: string, taskId: string, dto: UpdateTaskDto): Promise<TaskResponseDto> {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    this.verifyOwnership(task.userId, userId);

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        title: dto.title,
        description: dto.description,
        priority: dto.priority as Priority | undefined,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        tags: dto.tags,
      },
    });

    return this.mapToResponse(updated);
  }

  async completeTask(userId: string, taskId: string): Promise<TaskResponseDto> {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    this.verifyOwnership(task.userId, userId);

    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data: {
        status: 'COMPLETED' as any,
        completedAt: new Date(),
      },
    });

    return this.mapToResponse(updated);
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    this.verifyOwnership(task.userId, userId);

    await this.prisma.task.update({
      where: { id: taskId },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  private verifyOwnership(resourceUserId: string, authenticatedUserId: string): void {
    if (resourceUserId !== authenticatedUserId) {
      throw new ForbiddenException('You do not have permission');
    }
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
