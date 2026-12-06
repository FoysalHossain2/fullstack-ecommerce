import mongoose, { type FilterQuery, type SortOrder } from "mongoose";
import { ConflictError, NotFoundError } from "../utils/AppError.js";
import { paginate, type PaginationMeta } from "../utils/respond.js";
import { slugify } from "../utils/slugify.js";
import { Inventory } from "../models/inventory.model.js";
import { toProductDTO, type ProductDTO } from "../utils/dto.js";
import { Product, type IProduct } from "../models/product.model.js";
import type {
  CreateProductInput,
  ListShopInput,
  UpdateProductInput,
} from "../schemas/product.schema.js";

// ── Sort map ──────────────────────────────────────────────────────────────────

const SORTS: Record<ListShopInput["query"]["sort"], Record<string, SortOrder>> = {
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  name: { name: 1 },
  default: { createdAt: -1 },
};

// ── Shop list (public) ────────────────────────────────────────────────────────

export async function shopList(
  q: ListShopInput["query"],
  imageBaseUrl = "",
): Promise<{ items: ProductDTO[]; pagination: PaginationMeta }> {
  const filter: FilterQuery<IProduct> = { isActive: true };

  if (q.category) {
    filter.category = q.category;
  }

  // Audience pages show the pieces cut for that audience plus anything unisex.
  if (q.audience) {
    filter.audience = q.audience === "unisex" ? "unisex" : { $in: [q.audience, "unisex"] };
  }

  if (q.brand) {
    filter.brand = { $in: q.brand.split(",").map((s) => s.trim()) };
  }

  // color maps to variant values
  if (q.color) {
    filter["variants.value"] = { $in: q.color.split(",").map((s) => s.trim()) };
  }

  if (q.size) {
    filter.sizes = { $in: q.size.split(",").map((s) => s.trim()) };
  }

  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    filter.price = {
      ...(q.minPrice !== undefined ? { $gte: q.minPrice } : {}),
      ...(q.maxPrice !== undefined ? { $lte: q.maxPrice } : {}),
    };
  }

  if (q.inStock !== undefined) {
    filter.inStock = q.inStock === "true";
  }

  if (q.search) {
    filter.$text = { $search: q.search };
  }

  const skip = (q.page - 1) * q.limit;

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(SORTS[q.sort]).skip(skip).limit(q.limit).lean(),
    Product.countDocuments(filter),
  ]);

  // lean() returns plain objects — cast them to ProductDoc-compatible shape via DTO
  const items = docs.map((d) =>
    toProductDTO(d as unknown as Parameters<typeof toProductDTO>[0], imageBaseUrl),
  );

  return { items, pagination: paginate(q.page, q.limit, total) };
}

// ── Single product ────────────────────────────────────────────────────────────

export async function getBySlug(slug: string, imageBaseUrl = ""): Promise<ProductDTO> {
  const doc = await Product.findOne({ slug, isActive: true });
  if (!doc) throw new NotFoundError("Product not found.");
  return toProductDTO(doc, imageBaseUrl);
}

// ── Admin CRUD ────────────────────────────────────────────────────────────────

export async function create(input: CreateProductInput["body"], actorId: string): Promise<ProductDTO> {
  const slug = input.slug ?? `${slugify(input.name)}-${Date.now()}`;

  if (await Product.exists({ slug })) throw new ConflictError("Slug already exists.", "SLUG_EXISTS");

  const { ...rest } = input;

  const session = await mongoose.startSession();
  try {
    let created: ProductDTO | undefined;
    await session.withTransaction(async () => {
      const [product] = await Product.create([{ ...rest, slug, createdBy: actorId }], { session });
      if (!product) throw new Error("Product creation failed");
      await Inventory.create([{ productId: product._id, onHand: 0, reserved: 0 }], { session });
      created = toProductDTO(product);
    });
    if (!created) throw new Error("Transaction did not complete");
    return created;
  } finally {
    await session.endSession();
  }
}

export async function update(id: string, patch: UpdateProductInput["body"]): Promise<ProductDTO> {
  const $set = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
  const doc = await Product.findByIdAndUpdate(id, { $set }, { new: true, runValidators: true });
  if (!doc) throw new NotFoundError("Product not found.");
  return toProductDTO(doc);
}

/** Soft-delete: set isActive = false so historical data stays intact. */
export async function deactivate(id: string): Promise<void> {
  const res = await Product.updateOne({ _id: id }, { $set: { isActive: false } });
  if (res.matchedCount === 0) throw new NotFoundError("Product not found.");
}
