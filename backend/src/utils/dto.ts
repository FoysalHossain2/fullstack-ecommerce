import type { OrderDoc } from "../models/order.model.js";
import type { Audience, IVariant, ProductDoc } from "../models/product.model.js";
import type { UserDoc } from "../models/user.model.js";

/** Request/response shapes handed to clients. Never expose internal document fields. */

// ── Users ─────────────────────────────────────────────────────────────────────

export interface UserDTO {
  id: string;
  email: string;
  name: string;
  roles: UserDoc["roles"];
}

export const toUserDTO = (u: UserDoc): UserDTO => ({
  id: u.id as string,
  email: u.email,
  name: u.name,
  roles: u.roles,
});

// ── Products ──────────────────────────────────────────────────────────────────

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  category: string;
  audience: Audience;
  brand: string;
  price: number;
  compareAt?: number;
  badge?: string;
  rating: number;
  reviews: number;
  sold: number;
  viewers: number;
  inStock: boolean;
  sizes: string[];
  soldOutSizes: string[];
  description: string;
  variants: IVariant[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const toProductDTO = (p: ProductDoc): ProductDTO => ({
  // lean() documents expose `_id` but no `id` virtual, so fall back to it.
  id: (p.id as string | undefined) ?? String(p._id ?? ""),
  name: p.name,
  slug: p.slug,
  category: p.category,
  audience: p.audience ?? "unisex",
  brand: p.brand,
  price: p.price,
  ...(p.compareAt !== undefined ? { compareAt: p.compareAt } : {}),
  ...(p.badge !== undefined ? { badge: p.badge } : {}),
  rating: p.rating,
  reviews: p.reviews,
  sold: p.sold,
  viewers: p.viewers,
  inStock: p.inStock,
  sizes: p.sizes,
  soldOutSizes: p.soldOutSizes,
  description: p.description ?? "",
  variants: p.variants,
  isActive: p.isActive,
  createdAt: p.createdAt,
  updatedAt: p.updatedAt,
});

// ── Orders ────────────────────────────────────────────────────────────────────

export const toOrderDTO = (o: OrderDoc) => ({
  id: o.id as string,
  orderNumber: o.orderNumber,
  status: o.status,
  paymentStatus: o.paymentStatus,
  currency: o.currency,
  total: { amount: o.totalMinor, currency: o.currency },
  items: o.items.map((i) => ({
    productId: i.productId.toString(),
    name: i.name,
    sku: i.sku,
    unitPrice: { amount: i.unitPriceMinor, currency: o.currency },
    quantity: i.quantity,
  })),
  shippingAddress: o.shippingAddress,
  createdAt: o.createdAt,
});
export type OrderDTO = ReturnType<typeof toOrderDTO>;
