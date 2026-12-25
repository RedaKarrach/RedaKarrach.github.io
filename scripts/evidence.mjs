/**
 * Builds the SkyLoop captures shown on the site.
 * Reads the raw captures in .raw-shots/skyloop/ (copied from the SkyLoop
 * repository's docs/screenshots, never committed here) and writes WebP files
 * to src/assets/skyloop/. Anything still readable that should not be (the end
 * of a key ID, a private address, a user folder name, a teammate's prompt) is covered or
 * cropped here, in the same grey as the masks already on the images.
 * Run with `npm run evidence`.
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const rawDir = path.join(root, ".raw-shots", "skyloop");
const outDir = path.join(root, "src", "assets", "skyloop");
const MAX_WIDTH = 1600;
const MASK_GREY = "#595959";
const QUALITY = 86;

/** Extra masks, in pixels of the raw image: [left, top, width, height]. */
const MASKS = {
  "ai-correlation": [[872, 192, 51, 32]],
  "response-proof": [
    [370, 708, 30, 32],
    [250, 668, 20, 26],
    [145, 0, 96, 26],
    [145, 183, 96, 26],
    [145, 390, 96, 26],
    [145, 873, 96, 26],
  ],
  "detect-rce-two-sources": [
    [540, 476, 132, 24],
    [540, 634, 132, 24],
  ],
};

/** Crops, in pixels of the raw image: { left, top, width, height }. */
const CROPS = {
  "response-attacker-view": { left: 0, top: 36, width: 1600, height: 104 },
};

const stemOf = (file) => file.slice(0, file.lastIndexOf("."));

await mkdir(outDir, { recursive: true });
const files = (await readdir(rawDir)).sort();
for (const file of files) {
  const stem = stemOf(file);
  const masks = (MASKS[stem] ?? []).map(([left, top, width, height]) => ({
    input: { create: { width, height, channels: 3, background: MASK_GREY } },
    left,
    top,
  }));
  const masked = await sharp(await readFile(path.join(rawDir, file)))
    .composite(masks)
    .png()
    .toBuffer();
  const crop = CROPS[stem];
  const cropped = crop ? await sharp(masked).extract(crop).toBuffer() : masked;
  const out = await sharp(cropped)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toBuffer();
  await writeFile(path.join(outDir, `${stem}.webp`), out);
}
console.log(`evidence: ${files.length} captures written to ${path.relative(root, outDir)}`);
