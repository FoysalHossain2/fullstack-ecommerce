import { Schema, model, type HydratedDocument, type Types } from "mongoose";
import type { Currency } from "../types/currency.js";

export const ORDER_STATUSES = [
  "pending_payment",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
  "pending",
  "authorized",
  "paid",
  "failed",
  "partially_refunded",
  "refunded",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** Allowed fulfilment transitions. Payment status is a separate state machine. */
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_payment: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "delivered", "cancelled"],
  shipped: ["delivered"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export interface IOrderItem {
  productId: Types.ObjectId;
  name: string;
  sku: string;
  unitPriceMinor: number;
  quantity: number;
}

export interface IShippingAddress {
  recipient: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface IOrder {
  orderNumber: string;
  userId: Types.ObjectId;
  idempotencyKey: string;
  requestHash: string;
  items: IOrderItem[];
  currency: Currency;
  totalMinor: number;
  shippingAddress: IShippingAddress;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}
export type OrderDoc = HydratedDocument<IOrder>;

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    idempotencyKey: { type: String, required: true },
    requestHash: { type: String, required: true },
    items: {
      type: [
        {
          _id: false,
          productId: { type: Schema.Types.ObjectId, required: true },
          name: { type: String, required: true },
          sku: { type: String, required: true },
          unitPriceMinor: { type: Number, required: true, min: 0 },
          quantity: { type: Number, required: true, min: 1 },
        },
      ],
      required: true,
    },
    currency: { type: String, required: true },
    totalMinor: { type: Number, required: true, min: 0 },
    shippingAddress: {
      _id: false,
      type: {
        recipient: { type: String, required: true },
        phone: { type: String, required: true },
        line1: { type: String, required: true },
        line2: String,
        city: { type: String, required: true },
        postalCode: { type: String, required: true },
        country: { type: String, required: true },
      },
      required: true,
    },
    status: { type: String, enum: ORDER_STATUSES, default: "pending_payment" },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "pending" },
  },
  { timestamps: true },
);

orderSchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true });
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

export const Order = model<IOrder>("Order", orderSchema);
