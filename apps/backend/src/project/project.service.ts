import { Injectable, ForbiddenException, NotFoundException, ConflictException, Inject } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { IProjectRepository, ITaskRepository } from '@/database/repository.interface';
import { CreateProjectDto, UpdateProjectDto, ProjectResponseDto, ProjectStatsDto } from './dto';

@Injectable()
export class ProjectService {
  constructor(
    private prisma: PrismaService,
    @Inject('PROJECT_REPOSITORY') private repository: IProjectRepository,
    @Inject('TASK_REPOSITORY') private taskRepository: ITaskRepository,
  ) {}

  async createProject(userId: string, dto: CreateProjectDto): Promise<ProjectResponseDto> {
    const existingProject = await this.repository.findFirst(userId, dto.name);

    if (existingProject) {
      throw new ConflictException(`Project '${dto.name}' already exists`);
    }

    const project = await this.repository.create(userId, dto);

    return this.mapToResponse(project);
  }

  async getProject(userId: string, projectId: string): Promise<ProjectResponseDto> {
    const project = await this.repository.findUnique(userId, projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return this.mapToResponse(project);
  }

  async listProjects(userId: string): Promise<ProjectResponseDto[]> {
    const projects = await this.repository.findMany(userId);

    return projects.map(p => this.mapToResponse(p));
  }

  async updateProject(userId: string, projectId: string, dto: UpdateProjectDto): Promise<ProjectResponseDto> {
    const project = await this.repository.findUnique(userId, projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (dto.name && dto.name !== project.name) {
      const existingProject = await this.repository.findFirst(userId, dto.name);

      if (existingProject) {
        throw new ConflictException(`Project '${dto.name}' already exists`);
      }
    }

    const updated = await this.repository.update(userId, projectId, dto);

    return this.mapToResponse(updated);
  }

  async deleteProject(userId: string, projectId: string): Promise<void> {
    const project = await this.repository.findUnique(userId, projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Deletion strategy: When a project is deleted, tasks are not removed.
    // Tasks retain their projectId but are orphaned.
    // Future implementation may unassign tasks (set projectId = null) on deletion.
    await this.repository.delete(userId, projectId);
  }

  async getProjectTasks(userId: string, projectId: string): Promise<any[]> {
    const project = await this.repository.findUnique(userId, projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const tasks = await this.taskRepository.findMany(userId);
    return tasks.filter(t => t.projectId === projectId);
  }

  async getProjectStats(userId: string, projectId: string): Promise<ProjectStatsDto> {
    const project = await this.repository.findUnique(userId, projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const tasks = await this.taskRepository.findMany(userId);
    const projectTasks = tasks.filter(t => t.projectId === projectId);

    const completedTasks = projectTasks.filter(t => t.status === 'COMPLETED').length;
    const inProgressTasks = projectTasks.filter(t => t.status === 'IN_PROGRESS').length;
    const pendingTasks = projectTasks.filter(t => t.status === 'PENDING').length;
    const totalTasks = projectTasks.length;
    const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      totalTasks,
      completedTasks,
      pendingTasks: pendingTasks + inProgressTasks,
      completionPercentage,
    };
  }

  private mapToResponse(project: any): ProjectResponseDto {
    return {
      id: project.id,
      userId: project.userId,
      name: project.name,
      description: project.description,
      color: project.color,
      status: project.status,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
      archivedAt: project.archivedAt,
    };
  }
}
