import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('jwt.secret') || 'fallback-secret',
    });
  }
  
  async validate(payload: JwtPayload) {
    // Re-fetch user à chaque request (pour capturer les changements de statut)
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true, 
        email: true, 
        role: true, 
        status: true,
        firstName: true, 
        lastName: true, 
        accountType: true,
        pendingPenalty: true, 
        isEmailVerified: true
      }
    });
    
    if (!user) {
      throw new UnauthorizedException('Utilisateur introuvable');
    }
    
    return user;
  }
}
