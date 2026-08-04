export class NotificationResponseDto {
  id!: string;
  userId!: string;
  type!: string;
  status!: string;
  title!: string;
  message!: string;
  data?: Record<string, any>;
  taskId?: string;
  projectId?: string;
  readAt?: Date;
  createdAt!: Date;
  updatedAt!: Date;
}
