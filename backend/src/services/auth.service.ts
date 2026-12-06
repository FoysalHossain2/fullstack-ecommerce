import crypto from "node:crypto";
import argon2 from "argon2";
import { getEnv } from "../config/env.js";
import { logger } from "../config/logger.js";
import { AppError, ConflictError, UnauthorizedError } from "../utils/AppError.js";
import { User, type UserDoc } from "../models/user.model.js";
import { Session } from "../models/session.model.js";
import { toUserDTO, type UserDTO } from "../utils/dto.js";
import { generateRefreshToken, hashToken, signAccessToken } from "./token.service.js";
import { sendVerificationEmail, sendWelcomeEmail } from "./email.service.js";

const VERIFICATION_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_VERIFICATION_ATTEMPTS = 5;

export interface AuthResult {
  user: UserDTO;
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
}

  export interface VerificationChallenge {
    requiresVerification: true;
    email: string;
    message: string;
    devCode?: string;
}

  export type AuthOrVerificationResult = AuthResult | VerificationChallenge;

  export function isVerificationChallenge(
    result: AuthOrVerificationResult,
  ): result is VerificationChallenge {
  return "requiresVerification" in result && result.requiresVerification;
}

export async function generateAccessAndRefreshTokens(
  userId: string,
  userAgent?: string,
): Promise<Pick<AuthResult, "accessToken" | "refreshToken" | "refreshExpiresAt">> {
  const user = await User.findById(userId);
  if (!user || user.status !== "active") throw new UnauthorizedError("Account unavailable.");
  const { REFRESH_TOKEN_TTL_DAYS } = getEnv();
  const { token, hash } = generateRefreshToken();
  const refreshExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 86_400_000);
  await Session.create({
    userId: user.id as string,
    tokenHash: hash,
    expiresAt: refreshExpiresAt,
    ...(userAgent ? { userAgent } : {}),
  });
  return {
    accessToken: signAccessToken({ id: user.id as string, roles: user.roles }),
    refreshToken: token,
    refreshExpiresAt,
  };
}

async function issueVerificationCode(user: UserDoc): Promise<VerificationChallenge> {
  const code = crypto.randomInt(100_000, 1_000_000).toString();
  user.verificationCodeHash = hashToken(code);
  user.verificationCodeExpiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);
  user.verificationAttempts = 0;
  await user.save({ validateBeforeSave: false });

  const env = getEnv();
  if (env.NODE_ENV !== "production") {
    logger.info({ email: user.email, code }, "Auth verification code generated");
  }

  // Send the code via email (non-blocking — failure is logged, not thrown)
  void sendVerificationEmail(user.email, user.name, code);

  return {
    requiresVerification: true,
    email: user.email,
    message: "Verification code sent to your email. Please enter the 6-digit code to continue.",
    ...(env.NODE_ENV !== "production" ? { devCode: code } : {}),
  };
}

export async function register(
  input: { email: string; username?: string; name: string; password: string },
  _userAgent?: string,
): Promise<VerificationChallenge> {
  if (await User.exists({ email: input.email })) {
    throw new ConflictError("Email already registered.", "EMAIL_TAKEN");
  }
  if (input.username && (await User.exists({ username: input.username }))) {
    throw new ConflictError("Username already taken.", "USERNAME_TAKEN");
  }

  const passwordHash = await argon2.hash(input.password); // argon2id by default
  const user = await User.create({
    email: input.email,
    ...(input.username ? { username: input.username } : {}),
    name: input.name,
    passwordHash,
  });

  return issueVerificationCode(user);
}

export async function verifyEmail(
  input: { email: string; code: string },
  userAgent?: string,
): Promise<AuthResult> {
  const user = await User.findOne({ email: input.email }).select(
    "+verificationCodeHash +verificationCodeExpiresAt +verificationAttempts",
  );
  if (!user || user.status !== "active") {
    throw new AppError(400, "INVALID_VERIFICATION", "Invalid verification request.");
  }
  if (user.emailVerifiedAt) {
    return {
      user: toUserDTO(user),
      ...(await generateAccessAndRefreshTokens(user.id as string, userAgent)),
    };
  }
  if (!user.verificationCodeHash || !user.verificationCodeExpiresAt) {
    throw new AppError(400, "CODE_MISSING", "No active verification code. Please request a new one.");
  }
  if (user.verificationCodeExpiresAt <= new Date()) {
    throw new AppError(400, "CODE_EXPIRED", "Verification code expired. Please request a new one.");
  }
  if ((user.verificationAttempts ?? 0) >= MAX_VERIFICATION_ATTEMPTS) {
    throw new AppError(400, "TOO_MANY_ATTEMPTS", "Too many failed attempts. Please request a new code.");
  }

  if (hashToken(input.code) !== user.verificationCodeHash) {
    user.verificationAttempts = (user.verificationAttempts ?? 0) + 1;
    await user.save({ validateBeforeSave: false });
    throw new AppError(400, "INVALID_CODE", "Invalid verification code.");
  }

  user.emailVerifiedAt = new Date();
  user.verificationCodeHash = undefined;
  user.verificationCodeExpiresAt = undefined;
  user.verificationAttempts = 0;
  await user.save({ validateBeforeSave: false });

  // Send welcome email now that the address is confirmed (non-blocking)
  void sendWelcomeEmail(user.email, user.name);

  return {
    user: toUserDTO(user),
    ...(await generateAccessAndRefreshTokens(user.id as string, userAgent)),
  };
}

export async function resendVerification(email: string): Promise<VerificationChallenge> {
  const user = await User.findOne({ email });
  if (!user || user.status !== "active") {
    throw new AppError(400, "USER_NOT_FOUND", "User does not exist.");
  }
  if (user.emailVerifiedAt) {
    throw new AppError(400, "ALREADY_VERIFIED", "Email is already verified.");
  }
  return issueVerificationCode(user);
}

export async function login(
  input: { email?: string; username?: string; password: string },
  userAgent?: string,
): Promise < AuthOrVerificationResult > {
    const query = input.email
      ? { email: input.email }
      : { username: input.username };

    const user = await User.findOne(query).select("+passwordHash");
    // Same error for unknown email/username and wrong password.
    if(!user || !(await argon2.verify(user.passwordHash, input.password)) || user.status !== "active") {
    throw new UnauthorizedError("Invalid user credentials.");
  }

  if (!user.emailVerifiedAt) {
    return issueVerificationCode(user);
  }

  return {
    user: toUserDTO(user),
    ...(await generateAccessAndRefreshTokens(user.id as string, userAgent)),
  };
}

/** Rotates the refresh token. Presenting a revoked token revokes every session of that user. */
export async function refresh(rawToken: string | undefined, userAgent?: string): Promise<AuthResult> {
  if (!rawToken) throw new UnauthorizedError("Unauthorized request.");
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
    ...(await generateAccessAndRefreshTokens(user.id as string, userAgent)),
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
