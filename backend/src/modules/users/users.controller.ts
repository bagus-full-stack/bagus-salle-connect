import { Controller, Get, Patch, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { GdprRequestDto } from './dto/gdpr-request.dto';
import { BlockUserDto } from './dto/block-user.dto';
import { GrantRoleDto } from './dto/grant-role.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuditLog } from '../../common/decorators/audit.decorator';
import { Role } from '@prisma/client';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('users/me')
  getMyProfile(@CurrentUser('id') userId: string) {
    return this.usersService.getMyProfile(userId);
  }

  @Patch('users/me')
  @AuditLog('PROFILE_UPDATED')
  updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(userId, dto);
  }

  @Patch('users/me/password')
  @AuditLog('PASSWORD_CHANGED')
  changePassword(@CurrentUser('id') userId: string, @Body() dto: ChangePasswordDto) {
    return this.usersService.changePassword(userId, dto);
  }

  @Post('users/me/gdpr-request')
  submitGdprRequest(@CurrentUser('id') userId: string, @Body() dto: GdprRequestDto) {
    return this.usersService.submitGdprRequest(userId, dto);
  }

  @Get('users/me/gdpr-requests')
  getMyGdprRequests(@CurrentUser('id') userId: string) {
    return this.usersService.getMyGdprRequests(userId);
  }

  @Delete('users/me/gdpr-request/:id')
  @AuditLog('GDPR_REQUEST_CANCELLED')
  cancelGdprRequest(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.usersService.cancelGdprRequest(userId, id);
  }

  // --- ADMIN ---

  @Get('admin/users')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  findAll(
    @Query('status') status?: string,
    @Query('accountType') accountType?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.usersService.findAll(
      status, 
      accountType, 
      search, 
      page ? parseInt(page, 10) : 1, 
      limit ? parseInt(limit, 10) : 10
    );
  }

  @Get('admin/users/:id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  findOneById(@Param('id') id: string) {
    return this.usersService.findOneById(id);
  }

  @Patch('admin/users/:id/block')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @AuditLog('ACCOUNT_BLOCKED')
  blockUser(@CurrentUser('id') adminId: string, @Param('id') id: string, @Body() dto: BlockUserDto) {
    return this.usersService.blockUser(adminId, id, dto);
  }

  @Patch('admin/users/:id/unblock')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @AuditLog('ACCOUNT_UNBLOCKED')
  unblockUser(@CurrentUser('id') adminId: string, @Param('id') id: string) {
    return this.usersService.unblockUser(adminId, id);
  }

  @Patch('admin/users/:id/lift-penalty')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @AuditLog('PENALTY_LIFTED')
  liftPenalty(@CurrentUser('id') adminId: string, @Param('id') id: string) {
    return this.usersService.liftPenalty(adminId, id);
  }

  @Delete('admin/users/:id/anonymize')
  @Roles(Role.SUPER_ADMIN)
  @AuditLog('USER_ANONYMIZED')
  anonymizeUser(@CurrentUser('id') adminId: string, @Param('id') id: string) {
    return this.usersService.anonymizeUser(adminId, id);
  }

  @Post('admin/users/grant-role')
  @Roles(Role.SUPER_ADMIN)
  @AuditLog('ROLE_GRANTED')
  grantRole(@CurrentUser('id') superAdminId: string, @Body() dto: GrantRoleDto) {
    return this.usersService.grantRole(superAdminId, dto);
  }

  @Delete('admin/users/:id/revoke-role')
  @Roles(Role.SUPER_ADMIN)
  @AuditLog('ROLE_REVOKED')
  revokeRole(@CurrentUser('id') superAdminId: string, @Param('id') id: string) {
    return this.usersService.revokeRole(superAdminId, id);
  }
}
