import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app.js";
import { signAccessToken } from "../services/token.service.js";

const app = createApp({ CLIENT_ORIGINS: ["http://localhost:5173"] });

describe("API foundation (no database needed)", () => {
  it("reports liveness", async () => {
    const res = await request(app).get("/health/live");
    expect(res.status).toBe(200);
  });

  it("returns the standard error envelope for unknown routes", async () => {
    const res = await request(app).get("/api/v1/nope");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
    expect(res.body.error.requestId).toBeTruthy();
  });

  it("rejects unauthenticated product creation", async () => {
    const res = await request(app).post("/api/v1/products").send({});
    expect(res.status).toBe(401);
  });

  it("rejects customers creating products", async () => {
    const token = signAccessToken({ id: "665f1f77bcf86cd799439011", roles: ["customer"] });
    const res = await request(app).post("/api/v1/products").set("Authorization", `Bearer ${token}`).send({});
    expect(res.status).toBe(403);
  });

  it("validates product input strictly for admins", async () => {
    const token = signAccessToken({ id: "665f1f77bcf86cd799439011", roles: ["admin"] });
    const res = await request(app)
      .post("/api/v1/products")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "x", priceMinor: -5, isAdmin: true });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("requires an Idempotency-Key when creating orders", async () => {
    const token = signAccessToken({ id: "665f1f77bcf86cd799439011", roles: ["customer"] });
    const res = await request(app).post("/api/v1/orders").set("Authorization", `Bearer ${token}`).send({});
    expect(res.status).toBe(422);
  });

  it("rejects forged tokens", async () => {
    const res = await request(app).get("/api/v1/auth/me").set("Authorization", "Bearer not.a.jwt");
    expect(res.status).toBe(401);
  });
});
