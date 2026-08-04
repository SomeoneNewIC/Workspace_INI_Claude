export class TaskResponseDto {
  id!: string;
  userId!: string;
  title!: string;
  description?: string;
  priority!: string;
  status!: string;
  dueDate?: Date;
  completedAt?: Date;
  tags!: string[];
  projectId?: string;
  version!: number;
  createdAt!: Date;
  updatedAt!: Date;
  deletedAt?: Date;
}
