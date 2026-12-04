import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { validate } from "../middlewares/validate.js";
import * as controller from "../controllers/order.controller.js";
import { createOrderSchema, listOrdersSchema, orderIdSchema } from "../schemas/order.schema.js";

const router = Router();
router.use(authenticate);

router.post("/", validate(createOrderSchema), controller.create);
router.get("/", validate(listOrdersSchema), controller.list);
router.get("/:id", validate(orderIdSchema), controller.getById);

export default router;
