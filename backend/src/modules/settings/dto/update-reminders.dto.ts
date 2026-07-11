import { IsInt, Min, Max } from 'class-validator';

export class UpdateRemindersDto {
  @IsInt()
  @Min(1)
  firstReminderDays: number;

  @IsInt()
  @Min(2)
  secondReminderDays: number;

  @IsInt()
  @Min(1)
  @Max(5)
  maxReminders: number;
}
