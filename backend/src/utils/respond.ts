import type { Request, Response } from "express";

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export function sendData<T>(
  req: Request,
  res: Response,
  data: T,
  opts: { status?: number; pagination?: PaginationMeta } = {},
): void {
  res.status(opts.status ?? 200).json({
    data,
    meta: {
      requestId: String(req.id),
      ...(opts.pagination ? { pagination: opts.pagination } : {}),
    },
  });
}

export const paginate = (page: number, limit: number, totalItems: number): PaginationMeta => ({
  page,
  limit,
  totalItems,
  totalPages: Math.max(1, Math.ceil(totalItems / limit)),
});
