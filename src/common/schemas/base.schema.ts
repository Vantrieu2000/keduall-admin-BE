import { SchemaOptions } from 'mongoose';

/**
 * Base schema options for all Mongoose schemas
 * Provides consistent configuration across all models
 */
export const baseSchemaOptions: SchemaOptions = {
  timestamps: true, // Automatically add createdAt and updatedAt fields
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: any) => {
      // Transform _id to id
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
  toObject: {
    virtuals: true,
    transform: (_doc, ret: any) => {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    },
  },
};
