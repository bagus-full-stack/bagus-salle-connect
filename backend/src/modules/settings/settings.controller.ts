import { Controller, Get, Patch, Post, Body, UseGuards, Request } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { UpdateReservationRulesDto } from './dto/update-reservation-rules.dto';
import { UpdateBillingDto } from './dto/update-billing.dto';
import { UpdateRemindersDto } from './dto/update-reminders.dto';
import { UpdateGdprDto } from './dto/update-gdpr.dto';
import { UpdateNotificationsDto } from './dto/update-notifications.dto';

@Controller('admin/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  getSettings() {
    return this.settingsService.getSettings();
  }

  @Patch('reservation-rules')
  updateReservationRules(@Body() dto: UpdateReservationRulesDto, @Request() req: any) {
    return this.settingsService.updateReservationRules(dto, req.user.id);
  }

  @Patch('billing')
  updateBilling(@Body() dto: UpdateBillingDto, @Request() req: any) {
    return this.settingsService.updateBilling(dto, req.user.id);
  }

  @Patch('reminders')
  updateReminders(@Body() dto: UpdateRemindersDto, @Request() req: any) {
    return this.settingsService.updateReminders(dto, req.user.id);
  }

  @Patch('gdpr')
  updateGdpr(@Body() dto: UpdateGdprDto, @Request() req: any) {
    return this.settingsService.updateGdpr(dto, req.user.id);
  }

  @Patch('notifications')
  updateNotifications(@Body() dto: UpdateNotificationsDto, @Request() req: any) {
    return this.settingsService.updateNotifications(dto, req.user.id);
  }

  @Post('gdpr-version')
  publishNewGdprVersion(@Body('summary') summary: string, @Request() req: any) {
    return this.settingsService.publishNewGdprVersion(req.user.id, summary);
  }

  @Post('test-email')
  testEmailConfiguration(@Body('email') email: string) {
    return this.settingsService.testEmailConfiguration(email);
  }
}
