import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class AccountNotBlockedGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    if (user && user.status === 'BLOCKED') {
      throw new ForbiddenException('Action impossible : votre compte est bloqué. Contactez l\\'administration.');
    }
    
    return true;
  }
}
