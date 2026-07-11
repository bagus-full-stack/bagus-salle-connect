import { NestFactory, HttpAdapterHost } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { ConfigService } from '@nestjs/config';
import { initSentry, SentryExceptionFilter } from './config/sentry.config';
import { AppLoggerService } from './common/logger/app-logger.service';
import * as path from 'path';

async function bootstrap() {
  // Sentry
  initSentry(process.env.SENTRY_DSN || '', process.env.NODE_ENV || 'development');

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });
  
  // Custom Logger
  const appLogger = app.get(AppLoggerService);
  app.useLogger(appLogger);
  
  // Servir les fichiers uploadés publiquement
  app.useStaticAssets(path.join(process.cwd(), 'uploads'), {
    prefix: '/uploads',
  });
  
  const logger = new Logger('Bootstrap');
  const configService = app.get(ConfigService);

  // Sécurité
  app.use(helmet());
  
  const allowedOrigins = configService.get<string[]>('app.allowedOrigins') || [];
  app.enableCors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : '*',
  });

  // Validation globale
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Filtres et Intercepteurs
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalFilters(new PrismaExceptionFilter());
  
  // Sentry
  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(new SentryExceptionFilter(httpAdapter));
  
  app.useGlobalInterceptors(new TransformInterceptor());

  // Prefix API
  app.setGlobalPrefix('api');

  // Graceful shutdown
  app.enableShutdownHooks();

  const port = configService.get<number>('app.port') || 3000;
  await app.listen(port);
  logger.log(`Application backend démarrée sur le port ${port}`);
}
bootstrap();
