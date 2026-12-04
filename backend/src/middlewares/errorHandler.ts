import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError.js";

function isMongoDuplicateKey(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: number }).code === 11000;
}

// Express 5 forwards rejected async handlers here. Register after all routes.
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  const requestId = String(req.id);
  let status = 500;
  let code = "INTERNAL_ERROR";
  let message = "Something went wrong.";
  let details: AppError["details"];

  if (err instanceof AppError) {
    ({ status, code, message, details } = err);
  } else if (isMongoDuplicateKey(err)) {
    status = 409;
    code = "DUPLICATE";
    message = "A resource with the same unique value already exists.";
  } else if (typeof err === "object" && err !== null && "status" in err) {
    // e.g. malformed JSON rejected by express.json()
    const s = (err as { status: unknown }).status;
    if (typeof s === "number" && s >= 400 && s < 500) {
      status = s;
      code = "BAD_REQUEST";
      message = "Malformed request.";
    }
  }

  if (status >= 500) req.log.error({ err, requestId }, "request failed");

  res.status(status).json({
    error: { code, message, ...(details ? { details } : {}), requestId },
  });
}
