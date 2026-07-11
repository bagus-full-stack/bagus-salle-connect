import { IsString, MinLength } from 'class-validator';

export class RejectReservationDto {
  @IsString()
  @MinLength(10, { message: 'La raison doit contenir au moins 10 caractères.' })
  reason: string;
}
