import { z } from "zod";
import { objectId, paginationQuery } from "./common.schema.js";

// ── Shared sub-schemas ────────────────────────────────────────────────────────

const AUDIENCE_KEYS = ["women", "men", "unisex"] as const;
const variantSchema = z
  .object({
    name: z.string().min(1).max(64),
    value: z.string().min(1).max(64),
    image: z.string().url(),
    alt: z.string().max(200).optional(),
  })
  .strict();

// ── Shop list (public) ────────────────────────────────────────────────────────

export const SORT_KEYS = ["price-asc", "price-desc", "name", "default"] as const;

export const listShopSchema = z.object({
  query: z.object({
    ...paginationQuery,
    category: z.string().min(1).max(100).optional(),
    /** Product audience — women/men also return unisex pieces */
    audience: z.enum(AUDIENCE_KEYS).optional(),
    /** Comma-separated brand names */
    brand: z.string().optional(),
    /** Comma-separated color/variant values */
    color: z.string().optional(),
    /** Comma-separated size values */
    size: z.string().optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    inStock: z.enum(["true", "false"]).optional(),
    search: z.string().trim().min(1).max(100).optional(),
    sort: z.enum(SORT_KEYS).default("default"),
  }),
});
export type ListShopInput = z.infer<typeof listShopSchema>;

// ── Single product ────────────────────────────────────────────────────────────

export const getProductSchema = z.object({
  params: z.object({ slug: z.string().min(1).max(200) }),
});
export type GetProductInput = z.infer<typeof getProductSchema>;

// ── Create ────────────────────────────────────────────────────────────────────

export const createProductSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(200),
      slug: z.string().trim().min(2).max(200).optional(), // auto-generated if omitted
      category: z.string().trim().min(1).max(100),
      audience: z.enum(AUDIENCE_KEYS).default("unisex"),
      brand: z.string().trim().min(1).max(100),
      price: z.number().nonnegative(),
      compareAt: z.number().nonnegative().optional(),
      badge: z.string().max(50).optional(),
      inStock: z.boolean().default(true),
      sizes: z.array(z.string().min(1).max(20)).default([]),
      soldOutSizes: z.array(z.string().min(1).max(20)).default([]),
      description: z.string().max(5000).default(""),
      variants: z.array(variantSchema).max(20).default([]),
      isActive: z.boolean().default(true),
    })
    .strict(),
});
export type CreateProductInput = z.infer<typeof createProductSchema>;

// ── Update ────────────────────────────────────────────────────────────────────

export const updateProductSchema = z.object({
  params: z.object({ id: objectId }),
  body: z
    .object({
      name: z.string().trim().min(2).max(200),
      category: z.string().trim().min(1).max(100),
      audience: z.enum(AUDIENCE_KEYS),
      brand: z.string().trim().min(1).max(100),
      price: z.number().nonnegative(),
      compareAt: z.number().nonnegative(),
      badge: z.string().max(50),
      inStock: z.boolean(),
      sizes: z.array(z.string().min(1).max(20)),
      soldOutSizes: z.array(z.string().min(1).max(20)),
      description: z.string().max(5000),
      variants: z.array(variantSchema).max(20),
      isActive: z.boolean(),
    })
    .partial()
    .strict()
    .refine((b) => Object.keys(b).length > 0, "At least one field is required."),
});
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

// ── Delete ────────────────────────────────────────────────────────────────────

export const productIdSchema = z.object({ params: z.object({ id: objectId }) });
export type ProductIdInput = z.infer<typeof productIdSchema>;
