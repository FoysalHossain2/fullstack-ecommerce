import { Schema, model, type HydratedDocument, type Types } from "mongoose";

// ── Variant ──────────────────────────────────────────────────────────────────

export interface IVariant {
  name: string;   // e.g. "color"
  value: string;  // e.g. "Red"
  image: string;  // URL
  alt?: string;
}

const variantSchema = new Schema<IVariant>(
  {
    name: { type: String, required: true },
    value: { type: String, required: true },
    image: { type: String, required: true },
    alt: { type: String },
  },
  { _id: false },
);

// ── Product ───────────────────────────────────────────────────────────────────

export const AUDIENCES = ["women", "men", "unisex"] as const;
export type Audience = (typeof AUDIENCES)[number];

export interface IProduct {
  name: string;
  slug: string;
  category: string;
  audience: Audience;    // who the piece is cut for; drives the Women/Men pages
  brand: string;
  price: number;        // actual selling price (whole units, e.g. BDT)
  compareAt?: number;   // original / crossed-out price
  badge?: string;       // e.g. "New", "Sale"
  rating: number;
  reviews: number;
  sold: number;
  viewers: number;
  inStock: boolean;
  sizes: string[];
  soldOutSizes: string[];
  description?: string;
  variants: IVariant[];
  isActive: boolean;
  createdBy?: Types.ObjectId;  // optional — seeded products have no author
  createdAt: Date;
  updatedAt: Date;
}

export type ProductDoc = HydratedDocument<IProduct>;

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, required: true, index: true },
    audience: { type: String, enum: AUDIENCES, default: "unisex", index: true },
    brand: { type: String, required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    compareAt: { type: Number, min: 0 },
    badge: { type: String },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    sold: { type: Number, default: 0, min: 0 },
    viewers: { type: Number, default: 0, min: 0 },
    inStock: { type: Boolean, default: true },
    sizes: { type: [String], default: [] },
    soldOutSizes: { type: [String], default: [] },
    description: { type: String, default: "", maxlength: 5000 },
    variants: { type: [variantSchema], default: [] },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },  // optional for seeded products
  },
  { timestamps: true },
);

productSchema.index({ isActive: 1, category: 1, createdAt: -1 });
productSchema.index({ isActive: 1, audience: 1, createdAt: -1 });
productSchema.index({ isActive: 1, price: 1, _id: 1 });
productSchema.index({ name: "text", description: "text", brand: "text" });

export const Product = model<IProduct>("Product", productSchema);
