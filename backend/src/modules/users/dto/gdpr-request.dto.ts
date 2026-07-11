import { IsEnum } from 'class-validator';
import { GdprRequestType } from '@prisma/client';

export class GdprRequestDto {
  @IsEnum(GdprRequestType)
  type: GdprRequestType;
}
