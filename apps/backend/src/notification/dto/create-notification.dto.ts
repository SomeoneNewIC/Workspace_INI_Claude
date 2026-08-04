import { IsString, IsOptional, MaxLength, IsIn } from 'class-validator';

export class CreateNotificationDto {
  @IsIn(['TASK_OVERDUE', 'TASK_DUE_SOON', 'TASK_COMPLETED', 'PROJECT_ARCHIVED'])
  type!: string;

  @IsString()
  @MaxLength(200)
  title!: string;

  @IsString()
  @MaxLength(500)
  message!: string;

  @IsOptional()
  @IsString()
  taskId?: string;

  @IsOptional()
  @IsString()
  projectId?: string;

  @IsOptional()
  data?: Record<string, any>;
}
