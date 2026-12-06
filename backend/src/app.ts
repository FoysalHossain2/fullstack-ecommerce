import cookieParser from "cookie-parser";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import express, { type Express, type RequestHandler } from "express";
import helmetModule, { type HelmetOptions } from "helmet";
import { pinoHttp } from "pino-http";
import type { Env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { API_PREFIX, STATIC_ROUTE } from "./constants.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { notFound } from "./middlewares/notFound.js";
import { apiLimiter } from "./middlewares/rateLimit.js";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import healthRoutes from "./routes/health.routes.js";
import orderRoutes from "./routes/order.routes.js";
import uploadRoutes from "./routes/upload.routes.js";

// helmet 8 ships separate CJS/ESM declarations without a "types" export
// condition. Builders that resolve the CJS declaration (Vercel's type check)
// type the default import as the module namespace instead of the callable
// factory, so restore the call signature explicitly.
const helmet = helmetModule as unknown as (
  options?: Readonly<HelmetOptions>,
) => RequestHandler;

// src/app.ts and dist/app.js both sit one level below backend/, so this always
// resolves to backend/public.
const PUBLIC_DIR = join(dirname(fileURLToPath(import.meta.url)), "../public");

export function createApp(config: Pick<Env, "CLIENT_ORIGINS">): Express {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1); // behind Render/Railway/Fly proxy; adjust to your hosting

  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const incoming = req.headers["x-request-id"];
        const id = typeof incoming === "string" && incoming.length <= 64 ? incoming : `req_${randomUUID()}`;
        res.setHeader("X-Request-Id", id);
        return id;
      },
    }),
  );
  app.use(helmet());
  app.use(cors({ origin: config.CLIENT_ORIGINS, credentials: true }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  // Product photography (and any other bundled media) for the seeded catalogue.
  app.use(
    STATIC_ROUTE,
    express.static(PUBLIC_DIR, {
      maxAge: "7d",
      setHeaders: (res) => res.setHeader("Cross-Origin-Resource-Policy", "cross-origin"),
    }),
  );

  app.use("/health", healthRoutes);

  app.use(API_PREFIX, apiLimiter);
  app.use(`${API_PREFIX}/auth`, authRoutes);
  app.use(`${API_PREFIX}/products`, productRoutes);
  app.use(`${API_PREFIX}/orders`, orderRoutes);
  app.use(`${API_PREFIX}/uploads`, uploadRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
