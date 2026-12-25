/**
 * Builds the two bitmap icons from public/favicon.svg: favicon.ico for old
 * browsers and apple-touch-icon.png for phone home screens.
 * Run with `npm run icons` after changing the SVG. The output is committed.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const dir = path.join(process.cwd(), "public");
const svg = await readFile(path.join(dir, "favicon.svg"));
const ICO_SIZE = 32;
const TOUCH_SIZE = 180;
const DENSITY = 1200;

const png = (size) => sharp(svg, { density: DENSITY }).resize(size, size).png().toBuffer();

// An .ico file may carry a PNG as it is: a 6-byte header, one 16-byte entry, then the image.
const icon = await png(ICO_SIZE);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header.writeUInt8(ICO_SIZE, 6);
header.writeUInt8(ICO_SIZE, 7);
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(icon.length, 14);
header.writeUInt32LE(header.length, 18);
await writeFile(path.join(dir, "favicon.ico"), Buffer.concat([header, icon]));
await writeFile(path.join(dir, "apple-touch-icon.png"), await png(TOUCH_SIZE));
console.log("icons: favicon.ico and apple-touch-icon.png written");
