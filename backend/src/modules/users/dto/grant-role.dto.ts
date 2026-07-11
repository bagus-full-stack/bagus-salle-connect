import { IsEmail, IsEnum, NotEquals } from 'class-validator';
import { Role } from '@prisma/client';

export class GrantRoleDto {
  @IsEmail()
  targetEmail: string;

  @IsEnum(Role)
  @NotEquals(Role.USER, { message: 'Le rôle doit être ADMIN ou SUPER_ADMIN' })
  role: Role;
}
