import multer from "multer";
import type { Request } from "express";
import { ValidationError } from "../utils/AppError.js";

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB per file
const MAX_FILES = 5;

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: (err: Error | null, accept: boolean) => void,
) => {
  if (ALLOWED_MIME.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new ValidationError([
        {
          field: "file",
          message: `Unsupported MIME type: ${file.mimetype}. Allowed: jpeg, png, webp, gif.`,
        },
      ]),
      false,
    );
  }
};

/** Stores files in memory as buffers — no disk writes. */
const storage = multer.memoryStorage();

export const uploadImages = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE, files: MAX_FILES },
}).array("images", MAX_FILES);
