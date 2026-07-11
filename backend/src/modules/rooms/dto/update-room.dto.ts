import { IsString, IsInt, Min, IsOptional, IsBoolean, IsArray } from 'class-validator';

export class UpdateRoomDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  hourlyPrice?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  halfDayPrice?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  fullDayPrice?: number;

  @IsOptional()
  @IsString()
  contactPhone?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  equipmentIds?: string[];
}
