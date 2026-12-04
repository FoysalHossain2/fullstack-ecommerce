import { z } from "zod";
import { objectId, paginationQuery } from "./common.schema.js";

export const createOrderSchema = z.object({
  headers: z.object({ "idempotency-key": z.string().min(8).max(128) }),
  body: z
    .object({
      // The client sends ids + quantities only. Prices and totals are computed on the server.
      items: z
        .array(z.object({ productId: objectId, quantity: z.number().int().min(1).max(100) }).strict())
        .min(1)
        .max(50),
      shippingAddress: z
        .object({
          recipient: z.string().trim().min(1).max(120),
          phone: z.string().trim().min(6).max(20),
          line1: z.string().trim().min(1).max(200),
          line2: z.string().trim().max(200).optional(),
          city: z.string().trim().min(1).max(100),
          postalCode: z.string().trim().min(1).max(20),
          country: z.string().trim().length(2).toUpperCase(),
        })
        .strict(),
    })
    .strict(),
});
export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const listOrdersSchema = z.object({ query: z.object({ ...paginationQuery }) });
export type ListOrdersInput = z.infer<typeof listOrdersSchema>;

export const orderIdSchema = z.object({ params: z.object({ id: objectId }) });
export type OrderIdInput = z.infer<typeof orderIdSchema>;
