import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";
import { ValidationError } from "../utils/AppError.js";

/**
 * Validates body, query, params and headers together against one schema:
 *   z.object({ body: ..., query: ..., params: ..., headers: ... })
 * Parsed (stripped/coerced) output lands on req.validated.
 */
export const validate =
  (schema: ZodTypeAny) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
      headers: req.headers,
    });
    if (!result.success) {
      throw new ValidationError(
        result.error.issues.map((i) => ({
          field: i.path.join(".") || "request",
          message: i.message,
        })),
      );
    }
    req.validated = result.data;
    next();
  };

export const getValidated = <T>(req: Request): T => req.validated as T;
