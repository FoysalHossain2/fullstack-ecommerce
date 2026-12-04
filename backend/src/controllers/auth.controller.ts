import type { CookieOptions, Request, Response } from "express";
import { getEnv } from "../config/env.js";
import { REFRESH_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE_PATH } from "../constants.js";
import { getValidated } from "../middlewares/validate.js";
import { sendData } from "../utils/respond.js";
import { UnauthorizedError } from "../utils/AppError.js";
import * as authService from "../services/auth.service.js";
import type { LoginInput, RegisterInput } from "../schemas/auth.schema.js";

function cookieOptions(expires?: Date): CookieOptions {
  const env = getEnv();
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production" || env.COOKIE_SAMESITE === "none",
    sameSite: env.COOKIE_SAMESITE,
    path: REFRESH_TOKEN_COOKIE_PATH, // cookie is only sent to auth endpoints
    ...(expires ? { expires } : {}),
  };
}

function respond(req: Request, res: Response, result: authService.AuthResult, status = 200): void {
  res.cookie(REFRESH_TOKEN_COOKIE, result.refreshToken, cookieOptions(result.refreshExpiresAt));
  sendData(req, res, { user: result.user, accessToken: result.accessToken }, { status });
}

export async function register(req: Request, res: Response): Promise<void> {
  const { body } = getValidated<RegisterInput>(req);
  respond(req, res, await authService.register(body, req.get("user-agent")), 201);
}

export async function login(req: Request, res: Response): Promise<void> {
  const { body } = getValidated<LoginInput>(req);
  respond(req, res, await authService.login(body, req.get("user-agent")));
}

export async function refresh(req: Request, res: Response): Promise<void> {
  respond(req, res, await authService.refresh(req.cookies?.[REFRESH_TOKEN_COOKIE], req.get("user-agent")));
}

export async function logout(req: Request, res: Response): Promise<void> {
  await authService.logout(req.cookies?.[REFRESH_TOKEN_COOKIE]);
  res.clearCookie(REFRESH_TOKEN_COOKIE, cookieOptions());
  res.status(204).end();
}

export async function me(req: Request, res: Response): Promise<void> {
  if (!req.user) throw new UnauthorizedError();
  sendData(req, res, await authService.getProfile(req.user.id));
}
