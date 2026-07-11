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
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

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
    // Configuration Swagger (uniquement si activé dans .env)
  if (configService.get('app.enableSwagger')) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('SallesConnect API')
      .setDescription(
        'API de gestion des réservations de salles de conférence\n\n' +
        '**Devise : XOF (Franc CFA)**\n' +
        '**Authentification : Bearer JWT**\n\n' +
        'Pour tester :\n' +
        '1. POST /api/auth/login avec les credentials\n' +
        '2. Copier le accessToken reçu\n' +
        '3. Cliquer "Authorize" et coller le token'
      )
      .setVersion('1.0.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Token JWT obtenu via POST /api/auth/login',
          in: 'header'
        },
        'JWT-auth' // Nom de référence pour @ApiBearerAuth()
      )
      .addTag('Auth', 'Authentification et gestion des sessions')
      .addTag('Users', 'Gestion des profils et RGPD')
      .addTag('Rooms', 'Salles de conférence et disponibilités')
      .addTag('Reservations', 'Workflow de réservation')
      .addTag('Billing', 'Facturation et paiements XOF')
      .addTag('Admin', 'Dashboard et analytics administrateur')
      .addTag('Audit', 'Journaux d\'audit et traçabilité')
      .addTag('Settings', 'Paramètres système (Super-Admin)')
      .addTag('Health', 'Santé de l\'application')
      .build();
    
    const document = SwaggerModule.createDocument(app, swaggerConfig);
    
    // Swagger disponible sur /api (pas /api/docs pour ne pas confondre)
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,  // Garder le token entre les requêtes
        tagsSorter: 'alpha',
        operationsSorter: 'alpha'
      },
      customSiteTitle: 'SallesConnect API Docs'
    });
    
    logger.log(`📚 Swagger disponible sur : http://localhost:${port}/docs`);
  }

  await app.listen(port);
  logger.log(`Application backend démarrée sur le port ${port}`);
}
bootstrap();
