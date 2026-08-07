import { Injectable } from '@nestjs/common';
import { IProjectRepository, ITaskRepository, INotificationRepository } from './repository.interface';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaProjectRepository implements IProjectRepository {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, data: any): Promise<any> {
    return this.prisma.project.create({
      data: {
        userId,
        name: data.name,
        description: data.description,
        color: data.color || '#3b82f6',
        status: 'ACTIVE',
      },
    });
  }

  async findMany(userId: string): Promise<any[]> {
    return this.prisma.project.findMany({
      where: { userId },
    });
  }

  async findUnique(userId: string, projectId: string): Promise<any | null> {
    return this.prisma.project.findFirst({
      where: { id: projectId, userId },
    });
  }

  async findFirst(userId: string, name: string): Promise<any | null> {
    return this.prisma.project.findFirst({
      where: { userId, name },
    });
  }

  async update(userId: string, projectId: string, data: any): Promise<any> {
    return this.prisma.project.update({
      where: { id: projectId },
      data,
    });
  }

  async delete(userId: string, projectId: string): Promise<any> {
    return this.prisma.project.update({
      where: { id: projectId },
      data: {
        status: 'ARCHIVED',
        archivedAt: new Date(),
      },
    });
  }
}

@Injectable()
export class PrismaTaskRepository implements ITaskRepository {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, data: any): Promise<any> {
    const task = await this.prisma.task.create({
      data: {
        userId,
        title: data.title,
        description: data.description,
        priority: (data.priority || 'MEDIUM') as any,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        tags: data.tags || [],
      },
    });
    return { ...task, projectId: null };
  }

  async findMany(userId: string): Promise<any[]> {
    const tasks = await this.prisma.task.findMany({
      where: { userId },
    });
    return tasks.map((t) => ({ ...t, projectId: null }));
  }

  async findUnique(userId: string, taskId: string): Promise<any | null> {
    const task = await this.prisma.task.findFirst({
      where: { id: taskId, userId },
    });
    return task ? { ...task, projectId: null } : null;
  }

  async findFirst(userId: string, title: string): Promise<any | null> {
    const task = await this.prisma.task.findFirst({
      where: { userId, title },
    });
    return task ? { ...task, projectId: null } : null;
  }

  async update(userId: string, taskId: string, data: any): Promise<any> {
    const updated = await this.prisma.task.update({
      where: { id: taskId },
      data,
    });
    return { ...updated, projectId: null };
  }

  async delete(userId: string, taskId: string): Promise<any> {
    const deleted = await this.prisma.task.update({
      where: { id: taskId },
      data: { deletedAt: new Date() },
    });
    return { ...deleted, projectId: null };
  }

  async search(userId: string, filters: any): Promise<any> {
    const where: any = { userId };

    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search } },
        { description: { contains: filters.search } },
      ];
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.priority) {
      where.priority = filters.priority;
    }

    // Note: projectId filtering not supported in Prisma (many-to-many relation)
    // In-memory implementation handles it, Prisma returns all tasks

    if (filters.tags?.length) {
      where.tags = { hasSome: filters.tags };
    }

    const page = filters.page || 1;
    const limit = filters.limit || 10;

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    const itemsWithProjectId = items.map((item) => ({ ...item, projectId: null }));

    return {
      items: itemsWithProjectId,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1,
    };
  }
}

@Injectable()
export class PrismaNotificationRepository implements INotificationRepository {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, data: any): Promise<any> {
    return this.prisma.notification.create({
      data: {
        userId,
        type: data.type as any,
        title: data.title,
        message: data.message,
        data: data.data || null,
        taskId: data.taskId,
        projectId: data.projectId,
      },
    });
  }

  async findMany(userId: string): Promise<any[]> {
    return this.prisma.notification.findMany({
      where: { userId },
    });
  }

  async findUnread(userId: string): Promise<any[]> {
    return this.prisma.notification.findMany({
      where: { userId, status: 'UNREAD' },
    });
  }

  async updateRead(userId: string, notificationId: string): Promise<any> {
    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { status: 'READ' as any, readAt: new Date() },
    });
  }

  async updateAllRead(userId: string): Promise<any> {
    return this.prisma.notification.updateMany({
      where: { userId, status: 'UNREAD' },
      data: { status: 'READ' as any, readAt: new Date() },
    });
  }

  async getUnreadCount(userId: string): Promise<number> {
    return this.prisma.notification.count({
      where: { userId, status: 'UNREAD' },
    });
  }

  async delete(userId: string, notificationId: string): Promise<any> {
    return this.prisma.notification.delete({
      where: { id: notificationId },
    });
  }
}
