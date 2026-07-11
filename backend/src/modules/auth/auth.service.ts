import { Injectable, ConflictException, UnauthorizedException, ForbiddenException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { NotificationsService } from '../notifications/notifications.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User, AuditAction } from '@prisma/client';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly notifications: NotificationsService,
  ) {}

  async register(dto: RegisterDto, ip: string) {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) {
      throw new ConflictException('Un utilisateur avec cet email existe déjà.');
    }

    const rounds = this.configService.get<number>('bcrypt.rounds') || 12;
    const passwordHash = await bcrypt.hash(dto.password, rounds);

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otp, rounds);
    
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 24);

    const gdprConsentVersion = this.configService.get<string>('businessRules.gdprConsentVersion') || '1.0';

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        accountType: dto.accountType,
        phone: dto.phone,
        ifu: dto.ifu,
        rccm: dto.rccm,
        gdprConsentAt: new Date(),
        gdprConsentVersion,
        emailVerificationToken: otpHash,
        emailVerificationExpiry: expiry,
      }
    });

    this.notifications.sendVerificationEmail(
      user.email,
      user.firstName,
      otp
    ).catch(err =>
      this.logger.error(`Échec envoi email vérification à ${user.email}`, err)
    );

    await this.prisma.auditLog.create({
      data: {
        userId: user.id,
        userEmail: user.email,
        userRole: user.role,
        action: 'USER_REGISTERED',
        targetType: 'User',
        targetId: user.id,
        ipAddress: ip,
        details: 'Nouvel enregistrement utilisateur',
      }
    });

    return { message: 'Un email de vérification vous a été envoyé.' };
  }

  async verifyEmail(dto: VerifyEmailDto, ip: string) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) {
      throw new BadRequestException('Code ou email invalide.');
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email déjà vérifié.');
    }

    if (!user.emailVerificationToken || !user.emailVerificationExpiry) {
      throw new BadRequestException('Code invalide.');
    }

    if (new Date() > user.emailVerificationExpiry) {
      throw new BadRequestException('Code expiré.');
    }

    const isValid = await bcrypt.compare(dto.code, user.emailVerificationToken);
    if (!isValid) {
      throw new BadRequestException('Code invalide.');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isEmailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiry: null,
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: updatedUser.id,
        userEmail: updatedUser.email,
        userRole: updatedUser.role,
        action: 'EMAIL_VERIFIED',
        targetType: 'User',
        targetId: updatedUser.id,
        ipAddress: ip,
        details: 'Vérification email réussie',
      }
    });

    const accessToken = this.generateJwt(updatedUser);

    return {
      accessToken,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        role: updatedUser.role,
      }
    };
  }

  async login(dto: LoginDto, ip: string) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) {
      throw new UnauthorizedException('Identifiants invalides.');
    }

    if (!user.isEmailVerified) {
      throw new ForbiddenException('Veuillez vérifier votre adresse email.');
    }

    const isValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Identifiants invalides.');
    }

    if (user.status === 'BLOCKED') {
      throw new ForbiddenException("Votre compte est bloqué. Contactez l'administration.");
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: user.id,
        userEmail: user.email,
        userRole: user.role,
        action: 'USER_LOGIN',
        targetType: 'User',
        targetId: user.id,
        ipAddress: ip,
        details: 'Connexion utilisateur',
      }
    });

    const accessToken = this.generateJwt(user);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      }
    };
  }

  async forgotPassword(email: string, ip: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const hash = crypto.createHash('sha256').update(resetToken).digest('hex');
      
      const expiry = new Date();
      expiry.setHours(expiry.getHours() + 1);

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          passwordResetToken: hash,
          passwordResetExpiry: expiry,
        }
      });

      const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:4200';
      const resetUrl = `${frontendUrl}/auth/reset-password?token=${resetToken}`;
      this.notifications.sendPasswordResetEmail(
        user.email,
        user.firstName,
        resetUrl
      ).catch(err =>
        this.logger.error(`Échec envoi email reset à ${user.email}`, err)
      );
    }

    // Toujours retourner le même message pour des raisons de sécurité
    return { message: 'Si votre adresse email est reconnue, vous recevrez un lien de réinitialisation.' };
  }

  async resetPassword(dto: ResetPasswordDto, ip: string) {
    const hash = crypto.createHash('sha256').update(dto.token).digest('hex');
    
    const user = await this.prisma.user.findFirst({
      where: {
        passwordResetToken: hash,
        passwordResetExpiry: { gt: new Date() },
      }
    });

    if (!user) {
      throw new BadRequestException('Lien invalide ou expiré.');
    }

    const rounds = this.configService.get<number>('bcrypt.rounds') || 12;
    const passwordHash = await bcrypt.hash(dto.password, rounds);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpiry: null,
      }
    });

    await this.prisma.auditLog.create({
      data: {
        userId: user.id,
        userEmail: user.email,
        userRole: user.role,
        action: 'PASSWORD_RESET',
        targetType: 'User',
        targetId: user.id,
        ipAddress: ip,
        details: 'Réinitialisation de mot de passe',
      }
    });

    return { message: 'Mot de passe réinitialisé avec succès.' };
  }

  async resendVerification(email: string, ip: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { message: "Si l'email existe, un code a été envoyé." };
    }
    
    if (user.isEmailVerified) {
      throw new BadRequestException('Ce compte est déjà vérifié.');
    }

    const rounds = this.configService.get<number>('bcrypt.rounds') || 12;
    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otp, rounds);
    
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 24);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerificationToken: otpHash,
        emailVerificationExpiry: expiry,
      }
    });

    this.notifications.sendVerificationEmail(
      user.email,
      user.firstName,
      otp
    ).catch(err =>
      this.logger.error(`Échec renvoi email vérification à ${user.email}`, err)
    );

    return { message: 'Nouveau code de vérification envoyé.' };
  }
  
  async validateResetToken(token: string) {
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    
    const user = await this.prisma.user.findFirst({
      where: {
        passwordResetToken: hash,
        passwordResetExpiry: { gt: new Date() },
      }
    });

    if (!user) {
      throw new BadRequestException('Lien invalide ou expiré.');
    }
    
    return { valid: true };
  }

  private generateJwt(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    return this.jwtService.sign(payload);
  }
}
