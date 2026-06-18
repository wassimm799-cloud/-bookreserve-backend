import { IsDateString, IsMongoId } from 'class-validator';

export class CreateReservationDto {
  @IsMongoId()
  bookId: string;

  @IsDateString()
  dueDate: string;
}
