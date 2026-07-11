import { IsString, MinLength } from 'class-validator';

export class RejectChequeDto {
  @IsString()
  @MinLength(10, { message: 'La raison doit contenir au moins 10 caractères.' })
  reason: string;
}
