import rateLimitModule, { type Options, type RateLimitRequestHandler } from "express-rate-limit";

// Same dual-declaration caveat as helmet in app.ts: when the build resolves the
// CJS declaration (dist/index.d.cts), the default import is typed as the module
// namespace instead of the callable factory. Restore the call signature.
const rateLimit = rateLimitModule as unknown as (
  options?: Partial<Options>,
) => RateLimitRequestHandler;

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
