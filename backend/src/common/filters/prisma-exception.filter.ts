import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

// Définir un type minimal pour attraper l'erreur sans importer PrismaClientKnownRequestError
// afin d'éviter les erreurs TypeScript si Prisma n'est pas encore installé
export interface PrismaKnownError {
  code: string;
  clientVersion: string;
  meta?: Record<string, unknown>;
  message: string;
}

@Catch(Error)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  catch(exception: Error, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    
    // Check if it's a Prisma error (P prefix for known errors)
    if (this.isPrismaError(exception)) {
      const prismaError = exception as PrismaKnownError;
      
      let status = HttpStatus.INTERNAL_SERVER_ERROR;
      let message = 'Une erreur de base de données est survenue';
      let error = 'Database Error';

      switch (prismaError.code) {
        case 'P2002':
          status = HttpStatus.CONFLICT;
          message = 'Cette valeur existe déjà.';
          error = 'Conflict';
          break;
        case 'P2025':
          status = HttpStatus.NOT_FOUND;
          message = 'Ressource introuvable.';
          error = 'Not Found';
          break;
        case 'P2003':
          status = HttpStatus.BAD_REQUEST;
          message = 'Erreur de contrainte de clé étrangère.';
          error = 'Bad Request';
          break;
        case '23P01': // Exclusion violation (PostgreSQL chevauchement)
          status = HttpStatus.CONFLICT;
          message = 'Ce créneau est déjà réservé pour cette salle.';
          error = 'Conflict';
          break;
        default:
          this.logger.error(`Erreur Prisma non gérée: ${prismaError.code}`, exception.stack);
          break;
      }

      response.status(status).json({
        statusCode: status,
        message,
        error,
        timestamp: new Date().toISOString(),
        path: request.url,
      });
    } else {
      // Passer à d'autres filtres si ce n'est pas une erreur Prisma
      throw exception;
    }
  }

  private isPrismaError(exception: any): boolean {
    // Vérification basique pour ne pas dépendre directement de l'instance de classe Prisma
    return exception && typeof exception.code === 'string' && exception.code.startsWith('P') || exception.code === '23P01';
  }
}
