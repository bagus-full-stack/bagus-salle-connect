import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';
import { Reflector } from '@nestjs/core';
import { AuditAction } from '@prisma/client';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const auditAction = this.reflector.getAllAndOverride<AuditAction>('auditAction', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!auditAction) {
      return next.handle();
    }

    const req = context.switchToHttp().getRequest();
    const { ip, user, body, params, query } = req;
    
    return next.handle().pipe(
      tap((data) => {
        // Exécuter le logguer en arrière-plan sans bloquer la réponse
        this.logAction(auditAction, req, user, ip, body, params, query, data).catch((err) =>
          this.logger.error('Erreur lors du logging audit', err.stack),
        );
      }),
    );
  }

  private async logAction(
    action: AuditAction, 
    req: any, 
    user: any, 
    ip: string, 
    body: any, 
    params: any,
    query: any,
    responseData: any
  ) {
    let targetType = 'Unknown';
    let targetId = null;

    if (responseData && responseData.id) {
      targetId = responseData.id;
    } else if (params && params.id) {
      targetId = params.id;
    }

    if (req.url.includes('/reservations')) targetType = 'Reservation';
    else if (req.url.includes('/rooms')) targetType = 'Room';
    else if (req.url.includes('/users')) targetType = 'User';
    else if (req.url.includes('/invoices')) targetType = 'Invoice';
    else if (req.url.includes('/settings')) targetType = 'Settings';

    const relevantData = { body, params, query };

    await this.prisma.auditLog.create({
      data: {
        userId: user?.id,
        userEmail: user?.email,
        userRole: user?.role,
        isSystem: !user,
        action,
        targetType,
        targetId,
        ipAddress: ip || req.headers['x-forwarded-for'],
        details: JSON.stringify(relevantData),
      },
    });
  }
}
