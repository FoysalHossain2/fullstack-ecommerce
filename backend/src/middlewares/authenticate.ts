import type { NextFunction, Request, Response } from "express";
import { ACCESS_TOKEN_COOKIE } from "../constants.js";
import { UnauthorizedError } from "../utils/AppError.js";
import { verifyAccessToken } from "../services/token.service.js";

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  const cookieToken = req.cookies?.[ACCESS_TOKEN_COOKIE] as string | undefined;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : cookieToken;
  if (!token) throw new UnauthorizedError();
  req.user = verifyAccessToken(token);
  next();
}
