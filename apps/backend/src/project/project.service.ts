import { Injectable, ForbiddenException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import { CreateProjectDto, UpdateProjectDto, ProjectResponseDto } from './dto';

@Injectable()
export class ProjectService {
  constructor(private prisma: PrismaService) {}

  async createProject(userId: string, dto: CreateProjectDto): Promise<ProjectResponseDto> {
    const existingProject = await this.prisma.project.findFirst({
      where: {
        userId,
        name: dto.name,
      },
    });

    if (existingProject) {
      throw new ConflictException(`Project '${dto.name}' already exists`);
    }

    const project = await this.prisma.project.create({
      data: {
        userId,
        name: dto.name,
        description: dto.description,
        color: dto.color,
        status: 'ACTIVE',
      },
    });

    return this.mapToResponse(project);
  }

  async getProject(userId: string, projectId: string): Promise<ProjectResponseDto> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    this.verifyOwnership(project.userId, userId);

    return this.mapToResponse(project);
  }

  async listProjects(userId: string): Promise<ProjectResponseDto[]> {
    const projects = await this.prisma.project.findMany({
      where: {
        userId,
        archivedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });

    return projects.map(p => this.mapToResponse(p));
  }

  async updateProject(userId: string, projectId: string, dto: UpdateProjectDto): Promise<ProjectResponseDto> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    this.verifyOwnership(project.userId, userId);

    if (dto.name && dto.name !== project.name) {
      const existingProject = await this.prisma.project.findFirst({
        where: {
          userId,
          name: dto.name,
        },
      });

      if (existingProject) {
        throw new ConflictException(`Project '${dto.name}' already exists`);
      }
    }

    const updated = await this.prisma.project.update({
      where: { id: projectId },
      data: {
        name: dto.name,
        description: dto.description,
        color: dto.color,
      },
    });

    return this.mapToResponse(updated);
  }

  async deleteProject(userId: string, projectId: string): Promise<void> {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    this.verifyOwnership(project.userId, userId);

    await this.prisma.project.update({
      where: { id: projectId },
      data: {
        status: 'ARCHIVED',
        archivedAt: new Date(),
      },
    });
  }

  private verifyOwnership(resourceUserId: string, authenticatedUserId: string): void {
    if (resourceUserId !== authenticatedUserId) {
      throw new ForbiddenException('You do not have permission');
    }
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
