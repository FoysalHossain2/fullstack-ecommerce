import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import { getEnv } from "../config/env.js";
import { UnauthorizedError } from "../utils/AppError.js";
import type { Role } from "../models/user.model.js";

export interface AuthUser {
  id: string;
  roles: Role[];
}

export function signAccessToken(user: AuthUser): string {
  const env = getEnv();
  return jwt.sign({ roles: user.roles }, env.JWT_ACCESS_SECRET, {
    algorithm: "HS256",
    subject: user.id,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
    expiresIn: env.ACCESS_TOKEN_TTL_SECONDS,
  });
}

export function verifyAccessToken(token: string): AuthUser {
  const env = getEnv();
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: ["HS256"],
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
    });
    if (typeof payload === "string" || !payload.sub || !Array.isArray(payload.roles)) {
      throw new UnauthorizedError("Invalid token.");
    }
    return { id: payload.sub, roles: payload.roles as Role[] };
  } catch (err) {
    if (err instanceof UnauthorizedError) throw err;
    throw new UnauthorizedError("Invalid or expired token.");
  }
}

/** Opaque random refresh token; only its SHA-256 hash is stored. */
export function generateRefreshToken(): { token: string; hash: string } {
  const token = randomBytes(48).toString("base64url");
  return { token, hash: hashToken(token) };
}

export const hashToken = (token: string): string => createHash("sha256").update(token).digest("hex");
