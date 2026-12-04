import type { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../utils/AppError.js";
import { verifyAccessToken } from "../services/token.service.js";

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw new UnauthorizedError();
  req.user = verifyAccessToken(header.slice(7));
  next();
}
