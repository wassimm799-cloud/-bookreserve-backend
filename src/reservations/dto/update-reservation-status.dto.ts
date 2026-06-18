import { IsIn } from 'class-validator';

export class UpdateReservationStatusDto {
  @IsIn(['Pending', 'Active', 'Returned', 'Cancelled'])
  status: string;
}
