import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private logger = new Logger('PrismaService');
  private isConnected = false;

  async onModuleInit() {
    try {
      await this.$connect();
      this.isConnected = true;
      this.logger.log('✅ Connected to PostgreSQL');
    } catch (error) {
      if (process.env.DEV_MODE === 'true') {
        this.logger.warn('⚠️ PostgreSQL not available - using in-memory repositories');
        this.isConnected = false;
      } else {
        this.logger.error('❌ Failed to connect to PostgreSQL');
        throw error;
      }
    }
  }

  async onModuleDestroy() {
    if (this.isConnected) {
      await this.$disconnect();
    }
  }
}
