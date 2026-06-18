import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BookDocument = Book & Document;

@Schema({ timestamps: true })
export class Book {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  author: string;

  @Prop({ required: true })
  category: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, default: 'Available' })
  availability: string;

  @Prop({ required: true, default: 0 })
  rating: number;

  @Prop({ required: true, default: false })
  featured: boolean;

  @Prop()
  coverImage?: string;

  @Prop()
  isbn?: string;

  @Prop()
  publishedDate?: string;

  @Prop()
  pageCount?: number;

  @Prop()
  language?: string;
}

export const BookSchema = SchemaFactory.createForClass(Book);
