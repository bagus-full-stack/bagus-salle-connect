import { IsString, IsNumber, Min, Max } from 'class-validator';

export class UpdateBillingDto {
  @IsNumber()
  @Min(0)
  @Max(1)
  tvaRate: number;

  @IsString()
  chequeOrdre: string;

  @IsString()
  chequeBanque: string;

  @IsString()
  chequeAddress: string;
}
