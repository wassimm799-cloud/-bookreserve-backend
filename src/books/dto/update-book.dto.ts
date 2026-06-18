import { IsBoolean, IsNumber, IsOptional, IsString, IsUrl, Min, MinLength } from 'class-validator';

export class UpdateBookDto {
  @IsString()
  @MinLength(1)
  @IsOptional()
  title?: string;

  @IsString()
  @MinLength(1)
  @IsOptional()
  author?: string;

  @IsString()
  @MinLength(1)
  @IsOptional()
  category?: string;

  @IsString()
  @MinLength(1)
  @IsOptional()
  description?: string;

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
