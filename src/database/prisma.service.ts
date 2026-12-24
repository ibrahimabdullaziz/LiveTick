import {
  Inject,
  Injectable,
  Logger,
  OnApplicationShutdown,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import {
  MODULE_OPTIONS_TOKEN,
  type PrismaModuleOptions,
} from './prisma.module-definition.js';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnApplicationShutdown
{
  private readonly logger = new Logger(PrismaService.name);

  constructor(@Inject(MODULE_OPTIONS_TOKEN) options: PrismaModuleOptions) {
    super({ adapter: new PrismaPg({ connectionString: options.url }) });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    await this.$queryRaw`SELECT 1`;
    this.logger.log('Database connected');
  }
  async onApplicationShutdown(): Promise<void> {
    await this.$disconnect();
    this.logger.log('Database disconnected');
  }
}
