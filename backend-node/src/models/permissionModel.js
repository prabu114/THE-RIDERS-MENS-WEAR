import mongoose from 'mongoose';
import { defaultSchemaOptions } from './schemaOptions.js';

const permissionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: null },
  },
  defaultSchemaOptions
);

export const Permission = mongoose.model('Permission', permissionSchema, 'permissions');
