import { Schema, model, type Types } from "mongoose";

export interface IInventory {
  productId: Types.ObjectId;
  onHand: number;
  reserved: number;
}

const inventorySchema = new Schema<IInventory>(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, unique: true },
    onHand: { type: Number, required: true, min: 0, default: 0 },
    reserved: { type: Number, required: true, min: 0, default: 0 },
  },
  { timestamps: true },
);

export const Inventory = model<IInventory>("Inventory", inventorySchema);
