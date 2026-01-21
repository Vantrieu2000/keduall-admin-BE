import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * DTO for creating a new contact submission
 */
export class CreateContactSubmissionDto {
  @ApiProperty({
    description: 'Name of the person submitting the contact form',
    example: 'John Doe',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Name must not exceed 100 characters' })
  name!: string;

  @ApiProperty({
    description: 'Email address of the person submitting the contact form',
    example: 'john.doe@example.com',
  })
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;

  @ApiProperty({
    description: 'Subject of the contact submission',
    example: 'Inquiry about partnership opportunities',
    minLength: 5,
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty({ message: 'Subject is required' })
  @MinLength(5, { message: 'Subject must be at least 5 characters long' })
  @MaxLength(200, { message: 'Subject must not exceed 200 characters' })
  subject!: string;

  @ApiProperty({
    description: 'Message content of the contact submission',
    example: 'I would like to learn more about partnership opportunities...',
    minLength: 10,
    maxLength: 5000,
  })
  @IsString()
  @IsNotEmpty({ message: 'Message is required' })
  @MinLength(10, { message: 'Message must be at least 10 characters long' })
  @MaxLength(5000, { message: 'Message must not exceed 5000 characters' })
  message!: string;

  @ApiProperty({
    description: 'Status of the contact submission',
    example: 'new',
    enum: ['new', 'in-progress', 'resolved', 'closed'],
    required: false,
  })
  @IsEnum(['new', 'in-progress', 'resolved', 'closed'], {
    message: 'Status must be one of: new, in-progress, resolved, closed',
  })
  @IsOptional()
  status?: string;

  @ApiProperty({
    description: 'ID of the admin user assigned to handle this submission',
    example: '507f1f77bcf86cd799439011',
    required: false,
  })
  @IsString()
  @IsOptional()
  assignedTo?: string;

  @ApiProperty({
    description: 'Internal notes about the submission',
    example: 'Customer called back on 2024-01-15',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}
