import rateLimit from "express-rate-limit";

const skipInTests = () => process.env.NODE_ENV === "test";
const message = { error: { code: "RATE_LIMITED", message: "Too many requests. Try again later." } };

/** Tight limiter for register/login/refresh. Tune per environment. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: skipInTests,
  message,
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: skipInTests,
  message,
});
