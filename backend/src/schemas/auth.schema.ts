import { z } from "zod";

export const registerSchema = z.object({
  body: z
    .object({
      email: z.string().trim().toLowerCase().email().max(254),
      username: z.string().trim().toLowerCase().min(2).max(60).optional(),
      name: z.string().trim().min(1).max(120),
      password: z.string().min(6).max(128),
    })
    .strict(),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  body: z
    .object({
      email: z.string().trim().toLowerCase().email().max(254).optional(),
      username: z.string().trim().toLowerCase().min(1).max(60).optional(),
      password: z.string().min(1).max(128),
    })
    .strict()
    .refine((data) => Boolean(data.email || data.username), {
      message: "Username or email is required",
    }),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const verifyEmailSchema = z.object({
  body: z
    .object({
      email: z.string().trim().toLowerCase().email().max(254),
      code: z.string().trim().regex(/^\d{6}$/, "Verification code must be 6 digits"),
    })
    .strict(),
});
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export const resendVerificationSchema = z.object({
  body: z
    .object({
      email: z.string().trim().toLowerCase().email().max(254),
    })
    .strict(),
});
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
