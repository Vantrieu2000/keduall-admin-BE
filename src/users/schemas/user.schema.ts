import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { baseSchemaOptions } from '../../common/schemas/base.schema';
import { UserRole } from '../enums/user-role.enum';

export type UserDocument = User & Document;

/**
 * User schema for MongoDB
 * Stores user authentication and profile information
 */
@Schema(baseSchemaOptions)
export class User {
  @Prop({ required: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: true })
  password!: string;

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, type: String, enum: UserRole, default: UserRole.USER })
  role!: UserRole;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Create unique index on email field
UserSchema.index({ email: 1 }, { unique: true });

// Create index on role for role-based queries
UserSchema.index({ role: 1 });
