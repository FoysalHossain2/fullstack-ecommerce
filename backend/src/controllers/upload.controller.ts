import type { Request, Response } from "express";
import { ValidationError } from "../utils/AppError.js";
import { sendData } from "../utils/respond.js";
import { uploadImage } from "../services/upload.service.js";

/**
 * POST /api/v1/uploads/images
 *
 * Accepts up to 5 image files under the field name "images".
 * Returns an array of { url, publicId } objects.
 */
export async function uploadImages(req: Request, res: Response): Promise<void> {
  const files = req.files as Express.Multer.File[] | undefined;

  if (!files || files.length === 0) {
    throw new ValidationError([{ field: "images", message: "At least one image file is required." }]);
  }

  const results = await Promise.all(
    files.map((file) => uploadImage(file.buffer, file.originalname)),
  );

  sendData(req, res, results, { status: 201 });
}
