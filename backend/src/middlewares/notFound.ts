import type { Request, Response } from "express";
import { NotFoundError } from "../utils/AppError.js";

export function notFound(req: Request, _res: Response): void {
  throw new NotFoundError(`Route ${req.method} ${req.path} not found.`);
}
