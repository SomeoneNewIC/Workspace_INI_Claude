export class ProjectResponseDto {
  id!: string;
  userId!: string;
  name!: string;
  description?: string;
  color?: string;
  status!: string;
  createdAt!: Date;
  updatedAt!: Date;
  archivedAt?: Date;
}
