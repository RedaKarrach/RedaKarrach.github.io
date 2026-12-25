/**
 * Builds the evidence images shown on the case files.
 *  1. Converts the raw SkyLoop captures in .raw-shots/skyloop/ (copied from the
 *     SkyLoop repository's docs/screenshots) to WebP in public/evidence/skyloop/.
 *     Two captures still showed the last characters of an access key ID; those
 *     are covered here, in the same grey as the masks already on the images.
 *  2. Records the intrinsic size of every image the site shows (evidence,
 *     demos, lab screenshots) in src/content/evidence.json, so <img> tags can
 *     declare width and height.
 * Run with `npm run evidence`.
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const rawDir = path.join(root, ".raw-shots", "skyloop");
const outDir = path.join(root, "public", "evidence", "skyloop");
const manifest = path.join(root, "src", "content", "evidence.json");
const MAX_WIDTH = 1600;
const MASK_GREY = "#595959";

/** Extra masks, in pixels of the raw image: [left, top, width, height]. */
const EXTRA_MASKS = {
  "ai-correlation": [[872, 192, 51, 32]],
  "response-proof": [
    [370, 708, 30, 32],
    [250, 668, 20, 26],
  ],
};

const sizes = {};

async function exists(dir) {
  try {
    await readdir(dir);
    return true;
  } catch {
    return false;
  }
}

if (await exists(rawDir)) {
  await mkdir(outDir, { recursive: true });
  for (const file of (await readdir(rawDir)).sort()) {
    const stem = file.replace(/\.(png|jpe?g)$/i, "");
    let image = sharp(await readFile(path.join(rawDir, file)));
    const masks = (EXTRA_MASKS[stem] ?? []).map(([left, top, width, height]) => ({
      input: { create: { width, height, channels: 3, background: MASK_GREY } },
      left,
      top,
    }));
    if (masks.length) image = sharp(await image.composite(masks).png().toBuffer());
    const out = await image
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer();
    await writeFile(path.join(outDir, `${stem}.webp`), out);
  }
}

/** Every image folder the pages read from, keyed the way the content files name them. */
const FOLDERS = [
  ["skyloop", path.join("public", "evidence", "skyloop")],
  ["demos", path.join("public", "demos")],
  ["soc-lab", path.join("public", "screenshots", "soc-lab")],
];
for (const [key, dir] of FOLDERS) {
  const full = path.join(root, dir);
  if (!(await exists(full))) continue;
  for (const file of (await readdir(full)).sort()) {
    if (!/\.(webp|gif|png|jpe?g)$/i.test(file)) continue;
    const meta = await sharp(await readFile(path.join(full, file))).metadata();
    const height = meta.pageHeight ?? meta.height;
    sizes[`${key}/${file}`] = {
      src: `/${dir.split(path.sep).slice(1).join("/")}/${file}`,
      w: meta.width,
      h: height,
    };
  }
}

await writeFile(manifest, JSON.stringify(sizes, null, 2) + "\n");
console.log(
  `evidence: ${Object.keys(sizes).length} images recorded in ${path.relative(root, manifest)}`,
);
