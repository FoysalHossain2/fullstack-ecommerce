import { Readable } from "node:stream";
import type { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../config/cloudinary.js";
import { getEnv } from "../config/env.js";

export interface UploadResult {
  url: string;       // https secure delivery URL
  publicId: string;  // Cloudinary public_id (needed for deletion)
}

export interface UploadOptions {
  /**
   * Deterministic public_id inside CLOUDINARY_UPLOAD_FOLDER. When omitted the
   * uploader generates a unique name.
   */
  publicId?: string;
  /** Replace an asset that already uses the same public_id (default: true). */
  overwrite?: boolean;
}

/**
 * Uploads a file buffer to Cloudinary.
 * Returns the secure URL and public_id.
 */
export async function uploadImage(
  buffer: Buffer,
  originalName: string,
  options: UploadOptions = {},
): Promise<UploadResult> {
  const { CLOUDINARY_UPLOAD_FOLDER } = getEnv();
  const { publicId, overwrite = true } = options;

  return new Promise<UploadResult>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: CLOUDINARY_UPLOAD_FOLDER,
        resource_type: "image",
        use_filename: false,
        unique_filename: publicId === undefined,
        overwrite: publicId === undefined ? false : overwrite,
        invalidate: true,
        // Auto-quality and format for optimal delivery
        transformation: [{ quality: "auto", fetch_format: "auto" }],
        ...(publicId === undefined ? {} : { public_id: publicId }),
      },
      (error, result?: UploadApiResponse) => {
        if (error) return reject(error);
        if (!result) return reject(new Error("Cloudinary returned no result"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );

    Readable.from(buffer).pipe(uploadStream);
  });
}

/**
 * Deletes an image from Cloudinary by its public_id.
 */
export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
}
