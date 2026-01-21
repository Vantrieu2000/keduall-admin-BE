import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  IsEnum,
  IsInt,
  Min,
} from 'class-validator';

/**
 * DTO for creating a new FAQ entry
 */
export class CreateFaqDto {
  @ApiProperty({
    description: 'Question text',
    example: 'How do I reset my password?',
    minLength: 10,
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty({ message: 'Question is required' })
  @MinLength(10, { message: 'Question must be at least 10 characters' })
  @MaxLength(500, { message: 'Question must not exceed 500 characters' })
  question!: string;

  @ApiProperty({
    description: 'Answer text',
    example: 'You can reset your password by clicking the "Forgot Password" link on the login page.',
    minLength: 10,
    maxLength: 5000,
  })
  @IsString()
  @IsNotEmpty({ message: 'Answer is required' })
  @MinLength(10, { message: 'Answer must be at least 10 characters' })
  @MaxLength(5000, { message: 'Answer must not exceed 5000 characters' })
  answer!: string;

  @ApiProperty({
    description: 'Category of the FAQ entry',
    example: 'Account Management',
    minLength: 2,
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty({ message: 'Category is required' })
  @MinLength(2, { message: 'Category must be at least 2 characters' })
  @MaxLength(50, { message: 'Category must not exceed 50 characters' })
  category!: string;

  @ApiProperty({
    description: 'Order for manual sorting',
    example: 1,
    required: false,
  })
  @IsInt()
  @IsOptional()
  @Min(0)
  order?: number;

  @ApiProperty({
    description: 'Status of the FAQ entry',
    enum: ['draft', 'published', 'archived'],
    example: 'draft',
    required: false,
  })
  @IsEnum(['draft', 'published', 'archived'], { message: 'Invalid status' })
  @IsOptional()
  status?: string;

  @ApiProperty({
    description: 'URL of associated image',
    example: 'https://example.com/images/password-reset.png',
    required: false,
  })
  @IsString()
  @IsOptional()
  imageUrl?: string;
}
