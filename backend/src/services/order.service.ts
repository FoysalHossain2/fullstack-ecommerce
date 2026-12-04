import { createHash, randomBytes } from "node:crypto";
import mongoose from "mongoose";
import { ConflictError, NotFoundError, ValidationError } from "../utils/AppError.js";
import { paginate, type PaginationMeta } from "../utils/respond.js";
import type { AuthUser } from "./token.service.js";
import { Inventory } from "../models/inventory.model.js";
import { Product } from "../models/product.model.js";
import { toOrderDTO, type OrderDTO } from "../utils/dto.js";
import { Order, type OrderDoc } from "../models/order.model.js";
import type { CreateOrderInput } from "../schemas/order.schema.js";

const DEFAULT_CURRENCY = "BDT" as const;

const newOrderNumber = (): string =>
  `SS-${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`.toUpperCase();

function hashRequest(body: CreateOrderInput["body"]): string {
  const merged = new Map<string, number>();
  for (const i of body.items) merged.set(i.productId, (merged.get(i.productId) ?? 0) + i.quantity);
  const canonical = { items: [...merged.entries()].sort(), shippingAddress: body.shippingAddress };
  return createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
}

async function findExisting(userId: string, key: string, requestHash: string): Promise<OrderDoc | null> {
  const existing = await Order.findOne({ userId, idempotencyKey: key });
  if (!existing) return null;
  if (existing.requestHash !== requestHash) {
    throw new ConflictError(
      "Idempotency-Key was already used with a different request.",
      "IDEMPOTENCY_MISMATCH",
    );
  }
  return existing;
}

/**
 * Creates a pending order and reserves stock atomically.
 * - Prices come from the database, never from the client.
 * - Stock is reserved with a conditional update (available >= qty).
 * - Replaying the same Idempotency-Key returns the original order.
 */
export async function createOrder(
  actor: AuthUser,
  idempotencyKey: string,
  body: CreateOrderInput["body"],
): Promise<{ order: OrderDTO; replayed: boolean }> {
  const requestHash = hashRequest(body);

  const replay = await findExisting(actor.id, idempotencyKey, requestHash);
  if (replay) return { order: toOrderDTO(replay), replayed: true };

  const quantities = new Map<string, number>();
  for (const i of body.items) quantities.set(i.productId, (quantities.get(i.productId) ?? 0) + i.quantity);

  const products = await Product.find({ _id: { $in: [...quantities.keys()] }, isActive: true });
  if (products.length !== quantities.size) {
    throw new ValidationError([{ field: "items", message: "One or more products are unavailable." }]);
  }

  const currency = DEFAULT_CURRENCY;

  const items = products.map((p) => ({
    productId: p._id,
    name: p.name,
    sku: p.slug,           // slug is the stable human-readable identifier
    unitPriceMinor: p.price,
    quantity: quantities.get(p.id as string)!,
  }));
  const totalMinor = items.reduce((sum, i) => sum + i.unitPriceMinor * i.quantity, 0);

  const session = await mongoose.startSession();
  try {
    let created: OrderDoc | undefined;
    await session.withTransaction(async () => {
      for (const item of items) {
        const res = await Inventory.updateOne(
          {
            productId: item.productId,
            $expr: { $gte: [{ $subtract: ["$onHand", "$reserved"] }, item.quantity] },
          },
          { $inc: { reserved: item.quantity } },
          { session },
        );
        if (res.modifiedCount !== 1) {
          throw new ConflictError(`Insufficient stock for ${item.sku}.`, "INSUFFICIENT_STOCK");
        }
      }
      const [order] = await Order.create(
        [
          {
            orderNumber: newOrderNumber(),
            userId: actor.id,
            idempotencyKey,
            requestHash,
            items,
            currency,
            totalMinor,
            shippingAddress: body.shippingAddress,
          },
        ],
        { session },
      );
      created = order;
    });
    if (!created) throw new Error("Transaction did not complete");
    return { order: toOrderDTO(created), replayed: false };
  } catch (err) {
    if ((err as { code?: number }).code === 11000) {
      const winner = await findExisting(actor.id, idempotencyKey, requestHash);
      if (winner) return { order: toOrderDTO(winner), replayed: true };
    }
    throw err;
  } finally {
    await session.endSession();
  }
}

export async function listOwn(
  userId: string,
  page: number,
  limit: number,
): Promise<{ items: OrderDTO[]; pagination: PaginationMeta }> {
  const [docs, total] = await Promise.all([
    Order.find({ userId })
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Order.countDocuments({ userId }),
  ]);
  return { items: docs.map(toOrderDTO), pagination: paginate(page, limit, total) };
}

export async function getById(id: string, actor: AuthUser): Promise<OrderDTO> {
  const order = await Order.findById(id);
  const isOwner = order?.userId.toString() === actor.id;
  const isAdmin = actor.roles.includes("admin");
  // 404 (not 403) conceals the existence of other customers' orders.
  if (!order || (!isOwner && !isAdmin)) throw new NotFoundError("Order not found.");
  return toOrderDTO(order);
}
