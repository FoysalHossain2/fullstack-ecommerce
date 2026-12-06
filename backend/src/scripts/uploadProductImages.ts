/**
 * Image pipeline — uploads product photography to Cloudinary and rewrites the
 * seed data so `products.json` points at assets that actually exist.
 *
 * Run:  npm run upload:images
 * Then: npm run seed   (push the new URLs into MongoDB)
 *
 * Logic:
 *   - Uploads every file in public/products to CLOUDINARY_UPLOAD_FOLDER with a
 *     deterministic public_id (the file name, without extension) so re-runs
 *     overwrite instead of creating duplicates.
 *   - Maps each seeded product (and colour variant) onto one of those assets,
 *     then rewrites the `image` field in src/data/products.json with the real
 *     secure_url returned by Cloudinary.
 */

import "dotenv/config";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { configureCloudinary } from "../config/cloudinary.js";
import { getEnv } from "../config/env.js";
import { uploadImage } from "../services/upload.service.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const IMAGE_DIR = join(__dirname, "../../public/products");
const DATA_FILE = join(__dirname, "../data/products.json");

/** product slug → asset base name in public/products */
const ASSET_BY_SLUG: Record<string, string> = {
  "ribbed-blend-top": "ribbed-top-beige",
  "vneck-tshirt": "vneck-tshirt-olive",
  "slim-fit-chinos": "slim-fit-chinos",
  "highwaist-wide-leg-trousers": "crop-skinny-pants",
  "oversized-denim-jacket": "denim-jacket",
  "wool-blend-overcoat": "trench-coat",
  "leather-ankle-boots": "ankle-boots",
  "chunky-platform-sneakers": "platform-sneakers",
  "structured-tote-bag": "tote-bag",
  "mini-crossbody-bag": "crossbody-bag",
  "floral-midi-dress": "floral-midi-dress",
  "satin-slip-dress": "wrap-dress",
  "classic-oxford-shirt": "oxford-shirt",
  "merino-crewneck-sweater": "ribbed-top-knit",
  "selvedge-straight-jeans": "selvedge-jeans",
  "quilted-bomber-jacket": "bomber-jacket",
  "leather-penny-loafers": "penny-loafers",
  "suede-chelsea-boots": "chelsea-boots",
};

/** `slug:VariantName` overrides for products with a real photo per colour. */
const VARIANT_ASSET: Record<string, string> = {
  "ribbed-blend-top:Black": "ribbed-top-black",
  "highwaist-wide-leg-trousers:Charcoal": "leather-trousers",
};

interface SeedVariant {
  name: string;
  image: string;
}

interface SeedProduct {
  slug: string;
  variants: SeedVariant[];
}

async function uploadAll(): Promise<Map<string, string>> {
  configureCloudinary();

  const files = readdirSync(IMAGE_DIR).filter((file) =>
    [".png", ".jpg", ".jpeg", ".webp"].includes(extname(file).toLowerCase()),
  );

  if (files.length === 0) {
    throw new Error(`No images found in ${IMAGE_DIR}`);
  }

  const urls = new Map<string, string>();

  for (const file of files) {
    const publicId = file.slice(0, -extname(file).length);
    const buffer = readFileSync(join(IMAGE_DIR, file));
    const { url } = await uploadImage(buffer, file, { publicId });
    urls.set(publicId, url);
    console.log(`uploaded  ${publicId} -> ${url}`);
  }

  return urls;
}

/**
 * Rewrites only the `image` strings so the hand-formatted JSON layout of the
 * seed file stays byte-identical everywhere else.
 */
function rewriteSeedData(urls: Map<string, string>): void {
  const raw = readFileSync(DATA_FILE, "utf-8");
  const products = JSON.parse(raw) as SeedProduct[];

  let text = raw;
  let updated = 0;

  for (const product of products) {
    for (const variant of product.variants) {
      const asset =
        VARIANT_ASSET[`${product.slug}:${variant.name}`] ?? ASSET_BY_SLUG[product.slug];

      if (!asset) {
        throw new Error(`No asset mapped for ${product.slug} (${variant.name})`);
      }

      const url = urls.get(asset);
      if (!url) {
        throw new Error(`Asset "${asset}" was not uploaded (needed by ${product.slug})`);
      }
      if (variant.image === url) continue;

      text = text.split(variant.image).join(url);
      updated += 1;
    }
  }

  writeFileSync(DATA_FILE, text);
  console.log(`\nproducts.json: ${updated} image URL(s) rewritten`);
}

async function main(): Promise<void> {
  const env = getEnv();
  console.log(`Cloudinary folder: ${env.CLOUDINARY_UPLOAD_FOLDER}\n`);

  const urls = await uploadAll();
  writeFileSync(
    join(__dirname, "../data/productImageUrls.json"),
    `${JSON.stringify(Object.fromEntries(urls), null, 2)}\n`,
  );
  rewriteSeedData(urls);

  console.log("Done. Run `npm run seed` to update the database.");
}

main().catch((error: unknown) => {
  console.error("Upload error:", error);
  process.exit(1);
});
