import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  IsDateString,
} from 'class-validator';
import {
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementStatus,
} from '../schemas/announcement.schema';

/**
 * DTO for creating a new announcement
 */
export class CreateAnnouncementDto {
  @ApiProperty({
    description: 'Announcement title',
    example: 'System Maintenance Scheduled',
    minLength: 3,
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty({ message: 'Title is required' })
  @MinLength(3, { message: 'Title must be at least 3 characters' })
  @MaxLength(200, { message: 'Title must not exceed 200 characters' })
  title!: string;

  @ApiProperty({
    description: 'Announcement content',
    example: 'The system will be under maintenance on Sunday from 2 AM to 4 AM. Please save your work before this time.',
    minLength: 10,
    maxLength: 5000,
  })
  @IsString()
  @IsNotEmpty({ message: 'Content is required' })
  @MinLength(10, { message: 'Content must be at least 10 characters' })
  @MaxLength(5000, { message: 'Content must not exceed 5000 characters' })
  content!: string;

  @ApiProperty({
    description: 'Category of announcement',
    enum: AnnouncementCategory,
    example: AnnouncementCategory.MAINTENANCE,
  })
  @IsEnum(AnnouncementCategory, { message: 'Invalid announcement category' })
  @IsNotEmpty({ message: 'Category is required' })
  category!: AnnouncementCategory;

  @ApiProperty({
    description: 'Priority level of announcement',
    enum: AnnouncementPriority,
    example: AnnouncementPriority.MEDIUM,
    default: AnnouncementPriority.MEDIUM,
  })
  @IsEnum(AnnouncementPriority, { message: 'Invalid announcement priority' })
  @IsOptional()
  priority?: AnnouncementPriority;

  @ApiProperty({
    description: 'Status of announcement',
    enum: AnnouncementStatus,
    example: AnnouncementStatus.DRAFT,
    default: AnnouncementStatus.DRAFT,
    required: false,
  })
  @IsEnum(AnnouncementStatus, { message: 'Invalid announcement status' })
  @IsOptional()
  status?: AnnouncementStatus;

  @ApiProperty({
    description: 'Date when announcement was/will be published',
    example: '2024-01-15T10:00:00Z',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  publishedAt?: string;

  @ApiProperty({
    description: 'Date when announcement expires',
    example: '2024-01-20T10:00:00Z',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  expiresAt?: string;
}
