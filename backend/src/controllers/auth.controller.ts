import type { CookieOptions, Request, Response } from "express";
import { getEnv } from "../config/env.js";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE_PATH,
} from "../constants.js";
import { getValidated } from "../middlewares/validate.js";
import { sendData } from "../utils/respond.js";
import { UnauthorizedError } from "../utils/AppError.js";
import * as authService from "../services/auth.service.js";
import type {
  LoginInput,
  RegisterInput,
  ResendVerificationInput,
  VerifyEmailInput,
} from "../schemas/auth.schema.js";

  function refreshCookieOptions(expires?: Date): CookieOptions {
    const env = getEnv();
    return {
      httpOnly: true,
      secure: env.NODE_ENV === "production" || env.COOKIE_SAMESITE === "none",
      sameSite: env.COOKIE_SAMESITE,
      path: REFRESH_TOKEN_COOKIE_PATH,
      ...(expires ? { expires } : {}),
    };
  }

    function accessCookieOptions(): CookieOptions {
      const env = getEnv();
      return {
        httpOnly: true,
        secure: env.NODE_ENV === "production" || env.COOKIE_SAMESITE === "none",
        sameSite: env.COOKIE_SAMESITE,
      };
    }

    function respondWithTokens(
      req: Request,
      res: Response,
      result: authService.AuthResult,
      status = 200,
    ): void {
      res
        .cookie(ACCESS_TOKEN_COOKIE, result.accessToken, accessCookieOptions())
        .cookie(REFRESH_TOKEN_COOKIE, result.refreshToken, refreshCookieOptions(result.refreshExpiresAt));
      sendData(
        req,
        res,
        {
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken,
        },
        { status },
      );
    }

    export async function register(req: Request, res: Response): Promise<void> {
      const { body } = getValidated<RegisterInput>(req);
      const challenge = await authService.register(body, req.get("user-agent"));
      sendData(req, res, challenge, { status: 201 });
    }

    export async function verifyEmail(req: Request, res: Response): Promise<void> {
      const { body } = getValidated<VerifyEmailInput>(req);
      const result = await authService.verifyEmail(body, req.get("user-agent"));
      respondWithTokens(req, res, result, 200);
    }

    export async function resendVerification(req: Request, res: Response): Promise<void> {
      const { body } = getValidated<ResendVerificationInput>(req);
      const challenge = await authService.resendVerification(body.email);
      sendData(req, res, challenge, { status: 200 });
    }

    export async function login(req: Request, res: Response): Promise<void> {
      const { body } = getValidated<LoginInput>(req);
      const result = await authService.login(body, req.get("user-agent"));

      if (authService.isVerificationChallenge(result)) {
        sendData(req, res, result, { status: 200 });
        return;
      }

      respondWithTokens(req, res, result, 200);
    }

    export async function refresh(req: Request, res: Response): Promise<void> {
      const incomingRefreshToken =
        (req.cookies?.[REFRESH_TOKEN_COOKIE] as string | undefined) ||
        (req.cookies?.refreshToken as string | undefined) ||
        (typeof req.body?.refreshToken === "string" ? req.body.refreshToken : undefined);

      const result = await authService.refresh(incomingRefreshToken, req.get("user-agent"));
      respondWithTokens(req, res, result, 200);
    }

    export async function logout(req: Request, res: Response): Promise<void> {
      const incomingRefreshToken =
        (req.cookies?.[REFRESH_TOKEN_COOKIE] as string | undefined) ||
        (req.cookies?.refreshToken as string | undefined);

      await authService.logout(incomingRefreshToken);
      res
        .clearCookie(ACCESS_TOKEN_COOKIE, accessCookieOptions())
        .clearCookie(REFRESH_TOKEN_COOKIE, refreshCookieOptions());
      sendData(req, res, { loggedOut: true }, { status: 200 });
    }

    export async function me(req: Request, res: Response): Promise<void> {
      if (!req.user) throw new UnauthorizedError();
      sendData(req, res, await authService.getProfile(req.user.id));
    }
