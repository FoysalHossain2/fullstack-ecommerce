import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/live", (_req, res) => {
  res.json({ status: "ok" });
});

router.get("/ready", (_req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ status: dbUp ? "ok" : "unavailable", checks: { mongodb: dbUp } });
});

export default router;
