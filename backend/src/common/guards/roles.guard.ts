import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }
    
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    if (!user) {
      throw new ForbiddenException('Permissions insuffisantes pour cette action.');
    }
    
    // Hiérarchie : SUPER_ADMIN > ADMIN > USER
    const roleHierarchy: Record<Role, number> = { 
      USER: 0, 
      ADMIN: 1, 
      SUPER_ADMIN: 2 
    };
    
    const userLevel = roleHierarchy[user.role as Role] ?? 0;
    const requiredLevel = Math.min(...requiredRoles.map(r => roleHierarchy[r] ?? 0));
    
    if (userLevel < requiredLevel) {
      throw new ForbiddenException('Permissions insuffisantes pour cette action.');
    }
    
    return true;
  }
}
