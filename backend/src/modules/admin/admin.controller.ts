import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { AdminService } from './admin.service';
import { SchedulerService } from '../scheduler/scheduler.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly schedulerService: SchedulerService
  ) {}

  @Get('dashboard')
  getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('analytics')
  getAnalytics(
    @Query('from') from: string,
    @Query('to') to: string
  ) {
    return this.adminService.getAnalytics(from, to);
  }

  @Get('system/cron-status')
  getCronStatus() {
    return this.schedulerService.getCronStatus();
  }

  // Manual blocks
  @Get('rooms/:roomId/blocks')
  getManualBlocks(
    @Param('roomId') roomId: string,
    @Query('from') from: string,
    @Query('to') to: string
  ) {
    return this.adminService.getManualBlocks(roomId, from, to);
  }

  @Post('rooms/:roomId/blocks')
  createManualBlock(
    @Param('roomId') roomId: string,
    @Body() dto: any,
    @Request() req: any
  ) {
    return this.adminService.createManualBlock(roomId, dto, req.user.id);
  }

  @Patch('rooms/:roomId/blocks/:blockId')
  updateManualBlock(
    @Param('blockId') blockId: string,
    @Body() dto: any,
    @Request() req: any
  ) {
    return this.adminService.updateManualBlock(blockId, dto, req.user.id);
  }

  @Delete('rooms/:roomId/blocks/:blockId')
  deleteManualBlock(
    @Param('blockId') blockId: string,
    @Query('deleteAll') deleteAll: string,
    @Request() req: any
  ) {
    return this.adminService.deleteManualBlock(blockId, req.user.id, deleteAll === 'true');
  }
}
