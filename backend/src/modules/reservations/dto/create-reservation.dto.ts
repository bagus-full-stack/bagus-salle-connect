import { IsString, IsDateString, IsEnum, IsBoolean, Equals } from 'class-validator';
import { PaymentMethod } from '@prisma/client';

export class CreateReservationDto {
  @IsString()
  roomId: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsBoolean()
  @Equals(true, { message: 'Vous devez accepter les conditions d\'annulation' })
  cancellationPolicyConsent: boolean;

  @IsBoolean()
  @Equals(true, { message: 'Le consentement RGPD est obligatoire' })
  gdprConsent: boolean;
}
