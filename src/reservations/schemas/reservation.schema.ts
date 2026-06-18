import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Document } from 'mongoose';
import { Book } from '../../books/schemas/book.schema';
import { User } from '../../users/schemas/user.schema';

export type ReservationDocument = Reservation & Document;

@Schema({ timestamps: true })
export class Reservation {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Book', required: true })
  book: Book;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  user: User;

  @Prop({ required: true, default: Date.now })
  date: Date;

  @Prop({
    required: true,
    enum: ['Pending', 'Active', 'Returned', 'Cancelled'],
    default: 'Pending',
  })
  status: string;

  @Prop({ required: true })
  dueDate: Date;
}

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
