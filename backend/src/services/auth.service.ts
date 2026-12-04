import argon2 from "argon2";
import { getEnv } from "../config/env.js";
import { ConflictError, UnauthorizedError } from "../utils/AppError.js";
import { User } from "../models/user.model.js";
import { Session } from "../models/session.model.js";
import { toUserDTO, type UserDTO } from "../utils/dto.js";
import { generateRefreshToken, hashToken, signAccessToken } from "./token.service.js";

export interface AuthResult {
  user: UserDTO;
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
}

async function issueSession(
  user: { id: string; roles: ("customer" | "admin")[] },
  userAgent?: string,
): Promise<Pick<AuthResult, "accessToken" | "refreshToken" | "refreshExpiresAt">> {
  const { REFRESH_TOKEN_TTL_DAYS } = getEnv();
  const { token, hash } = generateRefreshToken();
  const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 86_400_000);
  await Session.create({
    userId: user.id,
    tokenHash: hash,
    expiresAt: refreshExpiresAt,
    ...(userAgent ? { userAgent } : {}),
  });
  return { accessToken: signAccessToken(user), refreshToken: token, refreshExpiresAt };
}

export async function register(
  input: { email: string; name: string; password: string },
  userAgent?: string,
): Promise<AuthResult> {
  if (await User.exists({ email: input.email }))
    throw new ConflictError("Email already registered.", "EMAIL_TAKEN");
  const passwordHash = await argon2.hash(input.password); // argon2id by default
  const user = await User.create({ email: input.email, name: input.name, passwordHash });
  return {
    user: toUserDTO(user),
    ...(await issueSession({ id: user.id as string, roles: user.roles }, userAgent)),
  };
}

export async function login(
  input: { email: string; password: string },
  userAgent?: string,
): Promise<AuthResult> {
  const user = await User.findOne({ email: input.email }).select("+passwordHash");
  // Same error for unknown email and wrong password.
  if (!user || !(await argon2.verify(user.passwordHash, input.password)) || user.status !== "active") {
    throw new UnauthorizedError("Invalid email or password.");
  }
  return {
    user: toUserDTO(user),
    ...(await issueSession({ id: user.id as string, roles: user.roles }, userAgent)),
  };
}

/** Rotates the refresh token. Presenting a revoked token revokes every session of that user. */
export async function refresh(rawToken: string | undefined, userAgent?: string): Promise<AuthResult> {
  if (!rawToken) throw new UnauthorizedError("Missing refresh token.");
  const session = await Session.findOne({ tokenHash: hashToken(rawToken) });
  if (!session) throw new UnauthorizedError("Invalid refresh token.");

  if (session.revokedAt) {
    await Session.updateMany(
      { userId: session.userId, revokedAt: { $exists: false } },
      { revokedAt: new Date() },
    );
    throw new UnauthorizedError("Refresh token reuse detected.");
  }
  if (session.expiresAt <= new Date()) throw new UnauthorizedError("Refresh token expired.");

  const user = await User.findById(session.userId);
  if (!user || user.status !== "active") throw new UnauthorizedError("Account unavailable.");

  // Atomic revoke guards against two parallel refreshes using the same token.
  const revoked = await Session.updateOne(
    { _id: session._id, revokedAt: { $exists: false } },
    { revokedAt: new Date() },
  );
  if (revoked.modifiedCount !== 1) throw new UnauthorizedError("Invalid refresh token.");

  return {
    user: toUserDTO(user),
    ...(await issueSession({ id: user.id as string, roles: user.roles }, userAgent)),
  };
}

export async function logout(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  await Session.updateOne(
    { tokenHash: hashToken(rawToken), revokedAt: { $exists: false } },
    { revokedAt: new Date() },
  );
}

export async function getProfile(userId: string): Promise<UserDTO> {
  const user = await User.findById(userId);
  if (!user) throw new UnauthorizedError();
  return toUserDTO(user);
}
