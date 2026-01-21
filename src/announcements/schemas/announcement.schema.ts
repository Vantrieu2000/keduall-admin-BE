import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { baseSchemaOptions } from '../../common/schemas/base.schema';

export type AnnouncementDocument = Announcement & Document;

/**
 * Announcement category enumeration
 */
export enum AnnouncementCategory {
  NEWS = 'news',
  UPDATE = 'update',
  ALERT = 'alert',
  MAINTENANCE = 'maintenance',
}

/**
 * Announcement priority enumeration
 */
export enum AnnouncementPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

/**
 * Announcement status enumeration
 */
export enum AnnouncementStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

/**
 * Announcement schema for MongoDB
 * Stores announcements with title, content, category, and priority
 */
@Schema(baseSchemaOptions)
export class Announcement {
  @Prop({ required: true, minlength: 3, maxlength: 200, trim: true })
  title!: string;

  @Prop({ required: true, minlength: 10, maxlength: 5000, trim: true })
  content!: string;

  @Prop({
    required: true,
    type: String,
    enum: AnnouncementCategory,
  })
  category!: AnnouncementCategory;

  @Prop({
    required: true,
    type: String,
    enum: AnnouncementPriority,
    default: AnnouncementPriority.MEDIUM,
  })
  priority!: AnnouncementPriority;

  @Prop({
    type: String,
    enum: AnnouncementStatus,
    default: AnnouncementStatus.DRAFT,
  })
  status!: AnnouncementStatus;

  @Prop({ type: Date })
  publishedAt?: Date;

  @Prop({ type: Date })
  expiresAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const AnnouncementSchema = SchemaFactory.createForClass(Announcement);

// Create indexes for query optimization
AnnouncementSchema.index({ status: 1, createdAt: -1 });
AnnouncementSchema.index({ category: 1 });
AnnouncementSchema.index({ priority: 1 });
AnnouncementSchema.index({ title: 'text', content: 'text' });
