import { IsInt, Min } from 'class-validator';

export class UpdateGdprDto {
  @IsInt()
  @Min(30)
  documentRetentionDays: number;

  @IsInt()
  @Min(1)
  inactivityAnonymizeYears: number;
}
