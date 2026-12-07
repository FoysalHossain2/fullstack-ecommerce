import crypto from "node:crypto";
import argon2 from "argon2";
import { getEnv } from "../config/env.js";
import { logger } from "../config/logger.js";
import { AppError, ConflictError, UnauthorizedError } from "../utils/AppError.js";
import { User, type UserDoc } from "../models/user.model.js";
import { EmailOtp, type EmailOtpPurpose } from "../models/emailOtp.model.js";
import { Session } from "../models/session.model.js";
import { toUserDTO, type UserDTO } from "../utils/dto.js";
import { generateRefreshToken, hashToken, signAccessToken } from "./token.service.js";
import {
  sendLoginOtpEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
} from "./email.service.js";

const VERIFICATION_TTL_MS = 30 * 1000; // 30 seconds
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
  expiresInSeconds: number;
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

async function issueVerificationCode(
  user: UserDoc,
  purpose: EmailOtpPurpose,
): Promise<VerificationChallenge> {
  const code = crypto.randomInt(100_000, 1_000_000).toString();
  const expireAt = new Date(Date.now() + VERIFICATION_TTL_MS);

  // Invalidate any previous unconsumed OTPs for this email, then create the new one
  await EmailOtp.updateMany(
    { email: user.email, consumeAt: null },
    { $set: { consumeAt: new Date() } },
  );
  await EmailOtp.create({
    email: user.email,
    purpose,
    codeHash: hashToken(code),
    attempts: 0,
    expireAt,
    consumeAt: null,
  });

  const emailResult =
    purpose === "login"
      ? await sendLoginOtpEmail(user.email, user.name, code)
      : await sendVerificationEmail(user.email, user.name, code);

  const env = getEnv();
  if (env.NODE_ENV !== "production") {
    logger.info(
      { email: user.email, code, purpose, previewUrl: emailResult.previewUrl },
      "Auth OTP generated",
    );
  }

  return {
    requiresVerification: true,
    email: user.email,
    expiresInSeconds: Math.floor(VERIFICATION_TTL_MS / 1000),
    message:
      purpose === "login"
        ?"We sent a 6-digit sign-in OTP to your email address. Valid for 30 seconds."
      : "We sent a 6-digit verification OTP to your email address. Valid for 30 seconds.",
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

  return issueVerificationCode(user, "registration");
}

export async function verifyEmail(
  input: { email: string; code: string },
  userAgent?: string,
): Promise<AuthResult> {
  const user = await User.findOne({ email: input.email });
  if (!user || user.status !== "active") {
    throw new AppError(400, "INVALID_VERIFICATION", "Invalid verification request.");
  }

    const otpRecord = await EmailOtp.findOne({
      email: user.email,
      consumeAt: null,
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      throw new AppError(400, "CODE_MISSING", "No active verification code. Please request a new one.");
    }
      if (otpRecord.expireAt <= new Date()) {
        throw new AppError(400, "CODE_EXPIRED", "Verification code expired. Please request a new one.");
      }
        if (otpRecord.attempts >= MAX_VERIFICATION_ATTEMPTS) {
          throw new AppError(400, "TOO_MANY_ATTEMPTS", "Too many failed attempts. Please request a new code.");
        }

          if (hashToken(input.code) !== otpRecord.codeHash) {
            otpRecord.attempts += 1;
            await otpRecord.save();
            throw new AppError(400, "INVALID_CODE", "Invalid verification code.");
          }

          otpRecord.consumeAt = new Date();
          await otpRecord.save();

          const isFirstVerification = !user.emailVerifiedAt;
          if (isFirstVerification) {
            user.emailVerifiedAt = new Date();
            await user.save({ validateBeforeSave: false });
          }

          // Send welcome email the first time the email address is confirmed
          if (isFirstVerification) {
            void sendWelcomeEmail(user.email, user.name);
          }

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
          return issueVerificationCode(user, user.emailVerifiedAt ? "login" : "registration");
        }

        export async function login(
          input: { email?: string; username?: string; password: string },
          _userAgent?: string,
        ): Promise<AuthOrVerificationResult> {
          const query = input.email
            ? { email: input.email }
            : { username: input.username };

          const user = await User.findOne(query).select("+passwordHash");
          // Same error for unknown email/username and wrong password.
          if (!user || !(await argon2.verify(user.passwordHash, input.password)) || user.status !== "active") {
            throw new UnauthorizedError("Invalid user credentials.");
          }

          // Send a fresh 6-digit OTP email when signing in
          return issueVerificationCode(user, "login");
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
