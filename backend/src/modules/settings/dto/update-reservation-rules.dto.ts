import { IsInt, Min, Max, IsNumber } from 'class-validator';

export class UpdateReservationRulesDto {
  @IsInt()
  @Min(1)
  @Max(30)
  approvalDeadlineDays: number;

  @IsInt()
  @Min(1)
  @Max(168)
  freeCancellationHours: number;

  @IsNumber()
  @Min(0)
  @Max(0.5)
  penaltyRate: number;

  @IsInt()
  @Min(1)
  @Max(36)
  penaltyExpiryMonths: number;
}
