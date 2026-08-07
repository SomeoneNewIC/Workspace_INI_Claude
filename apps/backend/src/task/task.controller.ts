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
  Query,
} from '@nestjs/common';
import { TaskService } from './task.service';
import { TaskSearchService } from './task-search.service';
import { JwtGuard } from '@/auth/jwt.guard';
import { CreateTaskDto, UpdateTaskDto, TaskResponseDto, SearchQueryDto, SearchResultDto } from './dto';

interface AuthenticatedRequest {
  user?: { id: string };
}

@Controller('tasks')
@UseGuards(JwtGuard)
export class TaskController {
  constructor(private taskService: TaskService, private searchService: TaskSearchService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Req() req: AuthenticatedRequest, @Body() dto: CreateTaskDto): Promise<TaskResponseDto> {
    const userId = req.user!.id;
    return this.taskService.createTask(userId, dto);
  }

  @Get('search/advanced')
  async search(@Req() req: AuthenticatedRequest, @Query() query: SearchQueryDto): Promise<SearchResultDto> {
    const userId = req.user!.id;
    return this.searchService.search(userId, query);
  }

  @Get()
  async list(@Req() req: AuthenticatedRequest): Promise<TaskResponseDto[]> {
    const userId = req.user!.id;
    return this.taskService.getUserTasks(userId);
  }

  @Get(':id')
  async get(@Req() req: AuthenticatedRequest, @Param('id') id: string): Promise<TaskResponseDto> {
    const userId = req.user!.id;
    return this.taskService.getTask(userId, id);
  }

  @Patch(':id')
  async update(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    const userId = req.user!.id;
    return this.taskService.updateTask(userId, id, dto);
  }

  @Patch(':id/complete')
  async complete(@Req() req: AuthenticatedRequest, @Param('id') id: string): Promise<TaskResponseDto> {
    const userId = req.user!.id;
    return this.taskService.completeTask(userId, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Req() req: AuthenticatedRequest, @Param('id') id: string): Promise<void> {
    const userId = req.user!.id;
    return this.taskService.deleteTask(userId, id);
  }
}
