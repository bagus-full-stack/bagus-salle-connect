import { IsString, IsEmail } from 'class-validator';

export class UpdateNotificationsDto {
  @IsString()
  @IsEmail()
  senderEmail: string;

  @IsString()
  senderName: string;

  @IsString()
  @IsEmail()
  replyToEmail: string;
}
