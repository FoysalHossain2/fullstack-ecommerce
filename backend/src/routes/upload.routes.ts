import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { uploadImages as multerUpload } from "../middlewares/upload.js";
import * as controller from "../controllers/upload.controller.js";

const router = Router();

/**
 * POST /api/v1/uploads/images
 * Multipart form-data, field name: "images" (up to 5 files, 5 MB each).
 * Requires: authenticated admin.
 * Returns: [{ url, publicId }]
 */
router.post("/images", authenticate, authorize("admin"), multerUpload, controller.uploadImages);

export default router;
