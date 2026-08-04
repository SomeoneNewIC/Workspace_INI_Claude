import { Module } from '@nestjs/common';
import { TaskService } from './task.service';
import { TaskSearchService } from './task-search.service';
import { TaskController } from './task.controller';

@Module({
  controllers: [TaskController],
  providers: [TaskService, TaskSearchService],
  exports: [TaskService, TaskSearchService],
})
export class TaskModule {}
