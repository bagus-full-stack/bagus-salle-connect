import { Controller, Get, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { Public } from '../../common/decorators/public.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Role } from '@prisma/client';

@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {}

  @Public()
  @Get()
  async check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks: {
        database: await this.checkDatabase(),
        storage: this.checkS3(),
        email: this.configService.get('sendgrid.apiKey') ? 'configured' : 'not-configured'
      },
      version: process.env.npm_package_version || '1.0.0',
      environment: this.configService.get('app.environment') || process.env.NODE_ENV || 'development'
    };
  }

  @Get('db')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async checkDatabaseDetailed() {
    const start = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      const tablesCount = await this.prisma.$queryRaw`
        SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public'
      `;
      return {
        status: 'ok',
        latency: Date.now() - start,
        tablesCount: Array.isArray(tablesCount) ? Number((tablesCount[0] as any)?.count || 0) : 0
      };
    } catch (error) {
      return {
        status: 'error',
        message: 'Base de données inaccessible',
        latency: Date.now() - start
      };
    }
  }

  private async checkDatabase() {
    try {
      const start = Date.now();
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', latency: Date.now() - start };
    } catch {
      return { status: 'error', message: 'Base de données inaccessible' };
    }
  }

  private checkS3() {
    const bucket = this.configService.get('AWS_S3_BUCKET_NAME');
    if (bucket) return 'configured';
    return 'not-configured';
  }
}
