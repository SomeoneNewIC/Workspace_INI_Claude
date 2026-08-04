import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from '@/database/database.module';
import { ProjectModule } from '@/project/project.module';
import { TaskModule } from '@/task/task.module';
import { NotificationModule } from '@/notification/notification.module';

@Module({
  imports: [DatabaseModule, ProjectModule, TaskModule, NotificationModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
