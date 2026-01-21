import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { baseSchemaOptions } from '../../common/schemas/base.schema';
import { FaqStatus } from '../enums/faq-status.enum';

export type FAQDocument = FAQ & Document;

/**
 * FAQ schema for MongoDB
 * Stores FAQ entries with questions, answers, and metadata
 */
@Schema(baseSchemaOptions)
export class FAQ {
  @Prop({ required: true, minlength: 10, maxlength: 500, trim: true })
  question!: string;

  @Prop({ required: true, minlength: 10, maxlength: 5000, trim: true })
  answer!: string;

  @Prop({ required: true, minlength: 2, maxlength: 50, trim: true })
  category!: string;

  @Prop({ type: Number, default: 0 })
  order?: number;

  @Prop({
    required: true,
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft',
  })
  status!: string;

  @Prop({ type: Number, default: 0 })
  views!: number;

  @Prop({ type: Number, default: 0 })
  helpful!: number;

  @Prop({ trim: true })
  imageUrl?: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  createdBy!: Types.ObjectId;

  createdAt?: Date;
  updatedAt?: Date;
}

export const FAQSchema = SchemaFactory.createForClass(FAQ);

// Create index on status for filtering
FAQSchema.index({ status: 1, createdAt: -1 });

// Create index on category for filtering
FAQSchema.index({ category: 1 });

// Create index on order for sorting
FAQSchema.index({ order: 1 });

// Create index on createdBy for user queries
FAQSchema.index({ createdBy: 1 });

// Create text indexes on question and answer for search functionality
FAQSchema.index({ question: 'text', answer: 'text' });
