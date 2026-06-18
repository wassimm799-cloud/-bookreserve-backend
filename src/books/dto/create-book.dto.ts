import { IsBoolean, IsNumber, IsOptional, IsString, IsUrl, Min, MinLength } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @MinLength(1)
  title: string;

  @IsString()
  @MinLength(1)
  author: string;

  @IsString()
  @MinLength(1)
  category: string;

  @IsString()
  @MinLength(1)
  description: string;

  @IsString()
  @IsOptional()
  availability?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  rating?: number;

  @IsBoolean()
  @IsOptional()
  featured?: boolean;

  @IsUrl({ require_protocol: true }, { message: 'coverImage must be a valid URL' })
  @IsOptional()
  coverImage?: string;

  @IsString()
  @IsOptional()
  isbn?: string;

  @IsString()
  @IsOptional()
  publishedDate?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  pageCount?: number;

  @IsString()
  @IsOptional()
  language?: string;
}
