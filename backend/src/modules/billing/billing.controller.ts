import { multerConfig } from '../storage/multer.config';
import { Throttle } from '@nestjs/throttler';
import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { BillingService } from './billing.service';
import { RejectChequeDto } from './dto/reject-cheque.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import { FilesInterceptor } from '@nestjs/platform-express';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('billing/my-invoices')
  getMyInvoices(@CurrentUser('id') userId: string, @Query() filters: any) {
    return this.billingService.getMyInvoices(userId, filters);
  }

  @Get('billing/:id')
  getInvoiceById(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.billingService.getInvoiceById(id, userId);
  }

  @Get('billing/:id/pdf')
  getInvoicePdfUrl(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.billingService.getInvoicePdfUrl(id, userId);
  }

  @Throttle({ default: { limit: 10, ttl: 3600000 } })
  @Post('billing/cheque-upload')
  @UseInterceptors(FilesInterceptor('files', 2, multerConfig))
  async uploadChequeDocuments(
    @CurrentUser('id') userId: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body('invoiceId') invoiceId: string
  ) {
    const chequeFile = files?.[0];
    const idFile = files?.[1];
    return this.billingService.uploadChequeDocuments(invoiceId, userId, chequeFile, idFile);
  }

  // --- ADMIN ---
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Get('admin/billing/pending')
  adminGetPendingPayments(@Query() filters: any) {
    return this.billingService.adminGetPendingPayments(filters);
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Get('admin/billing/unpaid')
  adminGetUnpaidInvoices() {
    return this.billingService.adminGetUnpaidInvoices();
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Get('admin/billing/:id/document/:type')
  getSignedDocumentUrl(
    @Param('id') id: string,
    @Param('type') type: 'cheque' | 'id',
    @CurrentUser('id') adminId: string
  ) {
    return this.billingService.getSignedDocumentUrl(id, adminId, type);
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Patch('admin/billing/:id/validate-cheque')
  validateCheque(@Param('id') id: string, @CurrentUser('id') adminId: string) {
    return this.billingService.validateCheque(id, adminId);
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Patch('admin/billing/:id/reject-cheque')
  rejectCheque(
    @Param('id') id: string,
    @CurrentUser('id') adminId: string,
    @Body() dto: RejectChequeDto
  ) {
    return this.billingService.rejectCheque(id, adminId, dto.reason);
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Patch('admin/billing/:id/mark-paid')
  markAsPaid(@Param('id') id: string, @CurrentUser('id') adminId: string) {
    return this.billingService.markAsPaid(id, adminId);
  }
}
