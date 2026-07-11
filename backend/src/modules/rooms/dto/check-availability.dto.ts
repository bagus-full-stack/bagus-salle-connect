import { IsDateString, IsOptional, IsInt, Min, IsString } from 'class-validator';

export class CheckAvailabilityDto {
  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  participantCount?: number;

  @IsOptional()
  @IsString()
  category?: string;
}
