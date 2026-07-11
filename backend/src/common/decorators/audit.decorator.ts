import { SetMetadata } from '@nestjs/common';
import { AuditAction } from '@prisma/client';

export const AuditLog = (action: AuditAction) => SetMetadata('auditAction', action);
