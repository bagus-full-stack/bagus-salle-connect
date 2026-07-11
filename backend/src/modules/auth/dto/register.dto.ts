import { IsEmail, IsString, MinLength, Matches, IsEnum, IsOptional, ValidateIf, IsNotEmpty, IsBoolean, Equals } from 'class-validator';
import { AccountType } from '@prisma/client';

export class RegisterDto {
  @IsEmail()
  email: string;

  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$/, {
    message: 'Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial',
  })
  password: string;

  @IsString()
  @MinLength(2)
  firstName: string;

  @IsString()
  lastName: string;

  @IsEnum(AccountType)
  accountType: AccountType;

  @IsOptional()
  @IsString()
  phone?: string;

  @ValidateIf(o => o.accountType === AccountType.PROFESSIONNEL)
  @IsString()
  @IsNotEmpty()
  ifu?: string;

  @ValidateIf(o => o.accountType === AccountType.PROFESSIONNEL)
  @IsString()
  @IsNotEmpty()
  rccm?: string;

  @IsBoolean()
  @Equals(true, { message: 'Le consentement RGPD est obligatoire' })
  gdprConsent: boolean;
}
