import mongoose from 'mongoose';
import { defaultSchemaOptions } from './schemaOptions.js';

const paymentSchema = new mongoose.Schema(
  {
    sale: { type: mongoose.Schema.Types.ObjectId, ref: 'Sale', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
    amount: { type: Number, required: true, min: 0 },
    method: { type: String, required: true },
    status: { type: String, default: 'COMPLETED' },
    reference: { type: String, default: null },
  },
  defaultSchemaOptions
);

export const Payment = mongoose.model('Payment', paymentSchema, 'payments');
