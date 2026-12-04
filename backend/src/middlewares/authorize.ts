import type { NextFunction, Request, Response } from "express";
import { ForbiddenError, UnauthorizedError } from "../utils/AppError.js";
import type { Role } from "../models/user.model.js";

/** Deny by default: user must hold at least one of the listed roles. */
export const authorize =
  (...allowed: Role[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) throw new UnauthorizedError();
    if (!req.user.roles.some((r) => allowed.includes(r))) throw new ForbiddenError();
    next();
  };
