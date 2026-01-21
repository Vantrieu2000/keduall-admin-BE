import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { baseSchemaOptions } from '../../common/schemas/base.schema';

export type PartnershipDocument = Partnership & Document;

/**
 * Partnership schema for MongoDB
 * Stores partnerships with title, description, partner information, and media
 */
@Schema(baseSchemaOptions)
export class Partnership {
  @Prop({ required: true, minlength: 3, maxlength: 200, trim: true })
  title!: string;

  @Prop({ required: true, minlength: 10, maxlength: 2000, trim: true })
  description!: string;

  @Prop({ required: true, minlength: 2, maxlength: 100, trim: true })
  partnerName!: string;

  @Prop({ trim: true })
  partnerLogo?: string;

  @Prop({ 
    type: String, 
    enum: ['draft', 'published', 'archived'], 
    default: 'draft' 
  })
  status!: string;

  @Prop()
  publishedAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const PartnershipSchema = SchemaFactory.createForClass(Partnership);

// Create indexes for query optimization
PartnershipSchema.index({ status: 1, createdAt: -1 });
PartnershipSchema.index({ partnerName: 'text', title: 'text' });
