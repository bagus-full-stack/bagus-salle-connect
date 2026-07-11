import { Controller, Get, Query, Res, Param, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { AuditService } from './audit.service';
import { AuditFilterDto } from './dto/audit-filter.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('admin/audit')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}
  
  @Get()
  async findAll(@Query() filters: AuditFilterDto) {
    const { page = 1, limit = 50, ...rest } = filters;
    return this.auditService.findAll(rest, page, limit);
  }
  
  @Get('stats')
  async getStats(
    @Query('from') from?: string,
    @Query('to') to?: string
  ) {
    return this.auditService.getStats(from, to);
  }
  
  @Get('export')
  async exportCsv(
    @Query() filters: AuditFilterDto,
    @Res() res: Response
  ) {
    const csvBuffer = await this.auditService.exportCsv(filters);
    
    const filename = `audit-sallesconnect-${
      new Date().toISOString().split('T')[0]
    }.csv`;
    
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"`
    );
    res.setHeader('Content-Length', csvBuffer.length);
    res.send(csvBuffer);
  }
  
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.auditService.findById(id);
  }
}
