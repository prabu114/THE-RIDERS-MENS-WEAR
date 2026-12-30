import mongoose from 'mongoose';
import { defaultSchemaOptions } from './schemaOptions.js';

const inventoryAdjustmentSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    changeQuantity: { type: Number, required: true },
    reason: { type: String, required: true },
    referenceId: { type: String, default: null },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  defaultSchemaOptions
);

export const InventoryAdjustment = mongoose.model(
  'InventoryAdjustment',
  inventoryAdjustmentSchema,
  'inventoryAdjustments'
);
