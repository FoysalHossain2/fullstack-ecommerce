import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authLimiter } from "../middlewares/rateLimit.js";
import { validate } from "../middlewares/validate.js";
import * as controller from "../controllers/auth.controller.js";
import {
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  verifyEmailSchema,
} from "../schemas/auth.schema.js";

const router = Router();

router.post("/register", authLimiter, validate(registerSchema), controller.register);
router.post("/verify-email", authLimiter, validate(verifyEmailSchema), controller.verifyEmail);
router.post(
  "/resend-verification",
  authLimiter,
  validate(resendVerificationSchema),
  controller.resendVerification,
);
router.post("/login", authLimiter, validate(loginSchema), controller.login);
router.post("/refresh", authLimiter, controller.refresh);
router.post("/logout", controller.logout);
router.get("/me", authenticate, controller.me);

export default router;
