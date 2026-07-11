import { IsString, IsInt, Min, IsOptional, IsBoolean, IsArray } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  name: string;

  @IsString()
  description: string;

  @IsString()
  category: string;

  @IsInt()
  @Min(1)
  capacity: number;

  @IsInt()
  @Min(0)
  hourlyPrice: number;

  @IsInt()
  @Min(0)
  halfDayPrice: number;

  @IsInt()
  @Min(0)
  fullDayPrice: number;

  @IsString()
  contactPhone: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  equipmentIds?: string[];
}
