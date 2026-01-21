import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  IsEnum,
  IsDateString,
  MinLength,
  MaxLength,
} from 'class-validator';

/**
 * DTO for creating a new partnership
 */
export class CreatePartnershipDto {
  @ApiProperty({
    description: 'Partnership title',
    example: 'Strategic Partnership with Tech Corp',
    minLength: 3,
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty({ message: 'Title is required' })
  @MinLength(3, { message: 'Title must be at least 3 characters' })
  @MaxLength(200, { message: 'Title must not exceed 200 characters' })
  title!: string;

  @ApiProperty({
    description: 'Partnership description',
    example: 'We are excited to announce our strategic partnership with Tech Corp to deliver innovative solutions...',
    minLength: 10,
    maxLength: 2000,
  })
  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  @MinLength(10, { message: 'Description must be at least 10 characters' })
  @MaxLength(2000, { message: 'Description must not exceed 2000 characters' })
  description!: string;

  @ApiProperty({
    description: 'Name of the partner',
    example: 'Tech Corp',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty({ message: 'Partner name is required' })
  @MinLength(2, { message: 'Partner name must be at least 2 characters' })
  @MaxLength(100, { message: 'Partner name must not exceed 100 characters' })
  partnerName!: string;

  @ApiProperty({
    description: 'URL of partner logo',
    example: 'https://example.com/logos/tech-corp.png',
    required: false,
  })
  @IsOptional()
  @IsUrl({}, { message: 'Partner logo must be a valid URL' })
  partnerLogo?: string;

  @ApiProperty({
    description: 'Partnership status',
    example: 'draft',
    enum: ['draft', 'published', 'archived'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['draft', 'published', 'archived'], { message: 'Status must be draft, published, or archived' })
  status?: string;

  @ApiProperty({
    description: 'Date when partnership was published',
    example: '2024-01-15T10:00:00Z',
    required: false,
  })
  @IsOptional()
  @IsDateString({}, { message: 'Published date must be a valid ISO 8601 date string' })
  publishedAt?: string;
}
