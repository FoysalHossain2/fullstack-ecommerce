import type { Request, Response } from "express";
import { UnauthorizedError } from "../utils/AppError.js";
import { getValidated } from "../middlewares/validate.js";
import { sendData } from "../utils/respond.js";
import * as orderService from "../services/order.service.js";
import type { CreateOrderInput, ListOrdersInput, OrderIdInput } from "../schemas/order.schema.js";

export async function create(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new UnauthorizedError();
  const { body, headers } = getValidated<CreateOrderInput>(req);
  const { order, replayed } = await orderService.createOrder(req.user, headers["idempotency-key"], body);
  if (replayed) res.setHeader("Idempotent-Replayed", "true");
  sendData(req, res, order, { status: replayed ? 200 : 201 });
}

export async function list(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new UnauthorizedError();
  const { query } = getValidated<ListOrdersInput>(req);
  const { items, pagination } = await orderService.listOwn(req.user.id, query.page, query.limit);
  sendData(req, res, items, { pagination });
}

export async function getById(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new UnauthorizedError();
  const { params } = getValidated<OrderIdInput>(req);
  sendData(req, res, await orderService.getById(params.id, req.user));
}
