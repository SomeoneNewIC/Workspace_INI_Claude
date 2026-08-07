export interface IProjectRepository {
  create(userId: string, data: { name: string; description?: string; color?: string }): Promise<any>;
  findMany(userId: string): Promise<any[]>;
  findUnique(userId: string, projectId: string): Promise<any | null>;
  findFirst(userId: string, name: string): Promise<any | null>;
  update(userId: string, projectId: string, data: { name?: string; description?: string; color?: string }): Promise<any>;
  delete(userId: string, projectId: string): Promise<any>;
}

export interface ITaskRepository {
  create(userId: string, data: {
    title: string;
    description?: string;
    priority?: string;
    dueDate?: string;
    tags?: string[];
    projectId?: string;
  }): Promise<any>;
  findMany(userId: string): Promise<any[]>;
  findUnique(userId: string, taskId: string): Promise<any | null>;
  findFirst(userId: string, title: string): Promise<any | null>;
  update(userId: string, taskId: string, data: any): Promise<any>;
  delete(userId: string, taskId: string): Promise<any>;
  search(userId: string, filters: any): Promise<any>;
}

export interface INotificationRepository {
  create(userId: string, data: {
    type: string;
    title: string;
    message: string;
    data?: Record<string, any>;
    taskId?: string;
    projectId?: string;
  }): Promise<any>;
  findMany(userId: string): Promise<any[]>;
  findUnread(userId: string): Promise<any[]>;
  updateRead(userId: string, notificationId: string): Promise<any>;
  updateAllRead(userId: string): Promise<any>;
  getUnreadCount(userId: string): Promise<number>;
  delete(userId: string, notificationId: string): Promise<any>;
}
