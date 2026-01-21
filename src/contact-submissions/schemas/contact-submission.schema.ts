import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { baseSchemaOptions } from '../../common/schemas/base.schema';

export type ContactSubmissionDocument = ContactSubmission & Document;

/**
 * ContactSubmission schema for MongoDB
 * Stores user-submitted contact form data including inquiries and messages
 */
@Schema(baseSchemaOptions)
export class ContactSubmission {
  @Prop({ required: true, minlength: 2, maxlength: 100, trim: true })
  name!: string;

  @Prop({ required: true, trim: true, lowercase: true })
  email!: string;

  @Prop({ required: true, minlength: 5, maxlength: 200, trim: true })
  subject!: string;

  @Prop({ required: true, minlength: 10, maxlength: 5000, trim: true })
  message!: string;

  @Prop({
    type: String,
    enum: ['new', 'in-progress', 'resolved', 'closed'],
    default: 'new',
  })
  status!: string;

  @Prop({ trim: true })
  assignedTo?: string;

  @Prop({ trim: true })
  notes?: string;

  @Prop()
  resolvedAt?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export const ContactSubmissionSchema =
  SchemaFactory.createForClass(ContactSubmission);

// Create index on status for filtering submissions by status
ContactSubmissionSchema.index({ status: 1 });

// Create index on createdAt for sorting by date
ContactSubmissionSchema.index({ createdAt: -1 });

// Create compound index on status and createdAt for efficient queries
ContactSubmissionSchema.index({ status: 1, createdAt: -1 });

// Create index on email for searching submissions by email
ContactSubmissionSchema.index({ email: 1 });
