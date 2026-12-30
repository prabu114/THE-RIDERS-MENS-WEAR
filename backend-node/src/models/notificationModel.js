import mongoose from 'mongoose';
import { defaultSchemaOptions } from './schemaOptions.js';

const notificationSchema = new mongoose.Schema(
  {
    recipientPhone: { type: String, required: true },
    channel: { type: String, enum: ['WHATSAPP', 'SMS'], required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['SENT', 'FAILED'], default: 'SENT' },
    sale: { type: mongoose.Schema.Types.ObjectId, ref: 'Sale', default: null },
  },
  defaultSchemaOptions
);

export const Notification = mongoose.model('Notification', notificationSchema, 'notifications');
