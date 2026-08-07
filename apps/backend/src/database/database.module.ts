import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { PrismaProjectRepository, PrismaTaskRepository, PrismaNotificationRepository } from './prisma.repository';
import { InMemoryProjectRepository, InMemoryTaskRepository, InMemoryNotificationRepository } from './in-memory.repository';
import { IProjectRepository, ITaskRepository, INotificationRepository } from './repository.interface';

const isDevelopment = process.env.DEV_MODE === 'true';

@Module({
  providers: [
    PrismaService,
    {
      provide: 'PROJECT_REPOSITORY',
      useClass: isDevelopment ? InMemoryProjectRepository : PrismaProjectRepository,
    },
    {
      provide: 'TASK_REPOSITORY',
      useClass: isDevelopment ? InMemoryTaskRepository : PrismaTaskRepository,
    },
    {
      provide: 'NOTIFICATION_REPOSITORY',
      useClass: isDevelopment ? InMemoryNotificationRepository : PrismaNotificationRepository,
    },
  ],
  exports: ['PROJECT_REPOSITORY', 'TASK_REPOSITORY', 'NOTIFICATION_REPOSITORY', PrismaService],
})
export class DatabaseModule {}
