import { Injectable } from '@nestjs/common';
import { IProjectRepository, ITaskRepository, INotificationRepository } from './repository.interface';

@Injectable()
export class InMemoryProjectRepository implements IProjectRepository {
  private projects: Map<string, any[]> = new Map();

  async create(userId: string, data: any): Promise<any> {
    const project = {
      id: this.generateId(),
      userId,
      name: data.name,
      description: data.description,
      color: data.color || '#3b82f6',
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date(),
      archivedAt: null,
    };

    if (!this.projects.has(userId)) {
      this.projects.set(userId, []);
    }
    this.projects.get(userId)!.push(project);
    return project;
  }

  async findMany(userId: string): Promise<any[]> {
    return this.projects.get(userId) || [];
  }

  async findUnique(userId: string, projectId: string): Promise<any | null> {
    const userProjects = this.projects.get(userId) || [];
    return userProjects.find((p) => p.id === projectId) || null;
  }

  async findFirst(userId: string, name: string): Promise<any | null> {
    const userProjects = this.projects.get(userId) || [];
    return userProjects.find((p) => p.name === name) || null;
  }

  async update(userId: string, projectId: string, data: any): Promise<any> {
    const userProjects = this.projects.get(userId) || [];
    const project = userProjects.find((p) => p.id === projectId);
    if (!project) return null;

    Object.assign(project, data, { updatedAt: new Date() });
    return project;
  }

  async delete(userId: string, projectId: string): Promise<any> {
    const userProjects = this.projects.get(userId) || [];
    const index = userProjects.findIndex((p) => p.id === projectId);
    if (index === -1) return null;

    userProjects[index] = {
      ...userProjects[index],
      status: 'ARCHIVED',
      archivedAt: new Date(),
      updatedAt: new Date(),
    };

    return userProjects[index];
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}

@Injectable()
export class InMemoryTaskRepository implements ITaskRepository {
  private tasks: Map<string, any[]> = new Map();

  async create(userId: string, data: any): Promise<any> {
    const task = {
      id: this.generateId(),
      userId,
      title: data.title,
      description: data.description,
      priority: data.priority || 'MEDIUM',
      status: 'PENDING',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      completedAt: null,
      tags: data.tags || [],
      projectId: data.projectId || null,
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
    };

    if (!this.tasks.has(userId)) {
      this.tasks.set(userId, []);
    }
    this.tasks.get(userId)!.push(task);
    return task;
  }

  async findMany(userId: string): Promise<any[]> {
    return (this.tasks.get(userId) || []).filter((t) => !t.deletedAt);
  }

  async findUnique(userId: string, taskId: string): Promise<any | null> {
    const userTasks = this.tasks.get(userId) || [];
    return userTasks.find((t) => t.id === taskId && !t.deletedAt) || null;
  }

  async findFirst(userId: string, title: string): Promise<any | null> {
    const userTasks = this.tasks.get(userId) || [];
    return userTasks.find((t) => t.title === title && !t.deletedAt) || null;
  }

  async update(userId: string, taskId: string, data: any): Promise<any> {
    const userTasks = this.tasks.get(userId) || [];
    const task = userTasks.find((t) => t.id === taskId && !t.deletedAt);
    if (!task) return null;

    Object.assign(task, data, { version: task.version + 1, updatedAt: new Date() });
    return task;
  }

  async delete(userId: string, taskId: string): Promise<any> {
    const userTasks = this.tasks.get(userId) || [];
    const task = userTasks.find((t) => t.id === taskId && !t.deletedAt);
    if (!task) return null;

    task.deletedAt = new Date();
    task.updatedAt = new Date();
    return task;
  }

  async search(userId: string, filters: any): Promise<any> {
    let userTasks = (this.tasks.get(userId) || []).filter((t) => !t.deletedAt);

    if (filters.search) {
      userTasks = userTasks.filter((t) =>
        t.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        t.description?.toLowerCase().includes(filters.search.toLowerCase())
      );
    }

    if (filters.status) {
      userTasks = userTasks.filter((t) => t.status === filters.status);
    }

    if (filters.priority) {
      userTasks = userTasks.filter((t) => t.priority === filters.priority);
    }

    if (filters.projectId) {
      userTasks = userTasks.filter((t) => t.projectId === filters.projectId);
    }

    if (filters.tags?.length) {
      userTasks = userTasks.filter((t) => filters.tags.some((tag: string) => t.tags.includes(tag)));
    }

    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const total = userTasks.length;
    const startIndex = (page - 1) * limit;
    const items = userTasks.slice(startIndex, startIndex + limit);

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1,
    };
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}

@Injectable()
export class InMemoryNotificationRepository implements INotificationRepository {
  private notifications: Map<string, any[]> = new Map();

  async create(userId: string, data: any): Promise<any> {
    const notification = {
      id: this.generateId(),
      userId,
      type: data.type,
      title: data.title,
      message: data.message,
      data: data.data || null,
      taskId: data.taskId,
      projectId: data.projectId,
      status: 'UNREAD',
      createdAt: new Date(),
      updatedAt: new Date(),
      readAt: null,
    };

    if (!this.notifications.has(userId)) {
      this.notifications.set(userId, []);
    }
    this.notifications.get(userId)!.push(notification);
    return notification;
  }

  async findMany(userId: string): Promise<any[]> {
    return this.notifications.get(userId) || [];
  }

  async findUnread(userId: string): Promise<any[]> {
    const userNotifications = this.notifications.get(userId) || [];
    return userNotifications.filter((n) => n.status === 'UNREAD');
  }

  async updateRead(userId: string, notificationId: string): Promise<any> {
    const userNotifications = this.notifications.get(userId) || [];
    const notification = userNotifications.find((n) => n.id === notificationId);
    if (!notification) return null;

    notification.status = 'READ';
    notification.readAt = new Date();
    notification.updatedAt = new Date();
    return notification;
  }

  async updateAllRead(userId: string): Promise<any> {
    const userNotifications = this.notifications.get(userId) || [];
    const updated: any[] = [];

    for (const notification of userNotifications) {
      if (notification.status === 'UNREAD') {
        notification.status = 'READ';
        notification.readAt = new Date();
        notification.updatedAt = new Date();
        updated.push(notification);
      }
    }

    return { count: updated.length };
  }

  async getUnreadCount(userId: string): Promise<number> {
    const userNotifications = this.notifications.get(userId) || [];
    return userNotifications.filter((n) => n.status === 'UNREAD').length;
  }

  async delete(userId: string, notificationId: string): Promise<any> {
    const userNotifications = this.notifications.get(userId) || [];
    const index = userNotifications.findIndex((n) => n.id === notificationId);
    if (index === -1) return null;
    const deleted = userNotifications.splice(index, 1);
    return deleted[0];
  }

  private generateId(): string {
    return Math.random().toString(36).substring(2, 15);
  }
}
