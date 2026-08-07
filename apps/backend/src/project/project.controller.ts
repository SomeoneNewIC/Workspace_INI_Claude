import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ProjectService } from './project.service';
import { JwtGuard } from '@/auth/jwt.guard';
import { CreateProjectDto, UpdateProjectDto, ProjectResponseDto } from './dto';

interface AuthenticatedRequest {
  user?: { id: string };
}

@Controller('projects')
@UseGuards(JwtGuard)
export class ProjectController {
  constructor(private projectService: ProjectService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Req() req: AuthenticatedRequest, @Body() dto: CreateProjectDto): Promise<ProjectResponseDto> {
    const userId = req.user!.id;
    return this.projectService.createProject(userId, dto);
  }

  @Get()
  async list(@Req() req: AuthenticatedRequest): Promise<ProjectResponseDto[]> {
    const userId = req.user!.id;
    return this.projectService.listProjects(userId);
  }

  @Get(':id')
  async get(@Req() req: AuthenticatedRequest, @Param('id') id: string): Promise<ProjectResponseDto> {
    const userId = req.user!.id;
    return this.projectService.getProject(userId, id);
  }

  @Patch(':id')
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
  ): Promise<ProjectResponseDto> {
    const userId = req.user!.id;
    return this.projectService.updateProject(userId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Req() req: AuthenticatedRequest, @Param('id') id: string): Promise<void> {
    const userId = req.user!.id;
    return this.projectService.deleteProject(userId, id);
  }
}
