import type { Request, Response } from "express";
import { UnauthorizedError } from "../utils/AppError.js";
import { getValidated } from "../middlewares/validate.js";
import { sendData } from "../utils/respond.js";
import * as productService from "../services/product.service.js";
import type {
  CreateProductInput,
  GetProductInput,
  ListShopInput,
  ProductIdInput,
  UpdateProductInput,
} from "../schemas/product.schema.js";

// ── Public ────────────────────────────────────────────────────────────────────

/**
 * Origin the client used to reach the API. Relative image references (the
 * bundled catalogue photos) are expanded against it so they stay loadable from
 * the frontend's origin too.
 */
function imageBaseUrl(req: Request): string {
  return `${req.protocol}://${req.get("host") ?? "localhost"}`;
}

/** GET /api/v1/products — paginated shop listing with filters */
export async function list(req: Request, res: Response): Promise<void> {
  const { query } = getValidated<ListShopInput>(req);
  const { items, pagination } = await productService.shopList(query, imageBaseUrl(req));
  sendData(req, res, items, { pagination });
}

/** GET /api/v1/products/:slug — single active product */
export async function getBySlug(req: Request, res: Response): Promise<void> {
  const { params } = getValidated<GetProductInput>(req);
  sendData(req, res, await productService.getBySlug(params.slug, imageBaseUrl(req)));
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export async function create(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new UnauthorizedError();
  const { body } = getValidated<CreateProductInput>(req);
  sendData(req, res, await productService.create(body, req.user.id), { status: 201 });
}

export async function update(req: Request, res: Response): Promise<void> {
  const { params, body } = getValidated<UpdateProductInput>(req);
  sendData(req, res, await productService.update(params.id, body));
}

export async function remove(req: Request, res: Response): Promise<void> {
  const { params } = getValidated<ProductIdInput>(req);
  await productService.deactivate(params.id);
  res.status(204).end();
}
