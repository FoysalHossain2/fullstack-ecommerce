/**
 * Seed script — inserts or updates products from src/data/products.json.
 *
 * Run:  npm run seed
 *
 * Logic:
 *   - Reads MONGODB_URI from .env (only that variable is required).
 *   - For each product, upserts by slug — no duplicates created.
 *   - Reports inserted / updated counts on completion.
 */

import "dotenv/config";
import mongoose from "mongoose";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { Product } from "../models/product.model.js";

// ── Helpers ───────────────────────────────────────────────────────────────────

const __dirname = dirname(fileURLToPath(import.meta.url));

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    console.error(`Error: ${key} is not set in your .env file.`);
    process.exit(1);
  }
  return value;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function seed(): Promise<void> {
  const uri = requireEnv("MONGODB_URI");

  await mongoose.connect(uri);
  console.log("MongoDB connected!");

  // Read the JSON file relative to this script
  const dataPath = join(__dirname, "../data/products.json");
  const products = JSON.parse(readFileSync(dataPath, "utf-8")) as Record<string, unknown>[];

  if (products.length === 0) {
    console.log("No products found in products.json — nothing to seed.");
    return;
  }

  // Upsert each product by slug
  const operations = products.map((product) => ({
    updateOne: {
      filter: { slug: product["slug"] },
      update: { $set: product },
      upsert: true,
    },
  }));

  const result = await Product.bulkWrite(operations);

  console.log("Products seeded successfully!");
  console.log(`Inserted: ${result.upsertedCount}`);
  console.log(`Updated:  ${result.modifiedCount}`);
  console.log(`Total:    ${products.length}`);
}

seed()
  .catch((err: unknown) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(() => {
    void mongoose.disconnect();
  });
