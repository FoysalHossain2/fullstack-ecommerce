import { z } from "zod";

export const registerSchema = z.object({
  body: z
    .object({
      email: z.string().trim().toLowerCase().email().max(254),
      name: z.string().trim().min(1).max(120),
      password: z.string().min(10).max(128),
    })
    .strict(),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  body: z
    .object({
      email: z.string().trim().toLowerCase().email().max(254),
      password: z.string().min(1).max(128),
    })
    .strict(),
});
export type LoginInput = z.infer<typeof loginSchema>;
