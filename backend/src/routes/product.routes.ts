import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import * as controller from "../controllers/product.controller.js";
import {
  createProductSchema,
  getProductSchema,
  listShopSchema,
  productIdSchema,
  updateProductSchema,
} from "../schemas/product.schema.js";

const router = Router();

// Public
router.get("/", validate(listShopSchema), controller.list);
router.get("/:slug", validate(getProductSchema), controller.getBySlug);

// Admin
router.post("/", authenticate, authorize("admin"), validate(createProductSchema), controller.create);
router.patch("/:id", authenticate, authorize("admin"), validate(updateProductSchema), controller.update);
router.delete("/:id", authenticate, authorize("admin"), validate(productIdSchema), controller.remove);

export default router;
