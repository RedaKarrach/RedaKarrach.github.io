/**
 * Turns the terminal recordings of the project repositories into web video.
 * Reads the GIFs in .raw-media/ (copied from each repository's docs/assets,
 * never committed here) and writes, per recording, to public/media/:
 *   <name>.mp4   H.264, muted, starts playing before it is fully downloaded
 *   <name>.webm  AV1, kept only when it is smaller than the MP4
 * and to src/assets/posters/<name>.webp the frame that shows the tool's result.
 * Also converts the still images listed in STILLS to src/assets/work/.
 * Run with `npm run media`.
 */
import { execFile } from "node:child_process";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import ffmpeg from "ffmpeg-static";
import sharp from "sharp";

const run = promisify(execFile);
const root = process.cwd();
const rawDir = path.join(root, ".raw-media");
const videoDir = path.join(root, "public", "media");
const posterDir = path.join(root, "src", "assets", "posters");
const stillDir = path.join(root, "src", "assets", "work");
const manifest = path.join(root, "src", "content", "media.json");

/** `poster` is how far into the recording the result is on screen, from 0 to 1. */
const RECORDINGS = [
  { name: "trailhound", poster: 0.97 },
  { name: "keyleak", poster: 1 },
  { name: "mcpot", poster: 1 },
  { name: "redbench", poster: 0.97 },
];

/** [file in .raw-media or public/demos, name under src/assets/work] */
const STILLS = [
  [path.join(rawDir, "redbench-overview.png"), "redbench-overview"],
  [path.join(root, "public", "demos", "trailhound-report-still.webp"), "trailhound-report"],
  [path.join(root, "public", "demos", "trailhound-still.webp"), "trailhound-terminal"],
  [path.join(root, "public", "demos", "keyleak-still.webp"), "keyleak-contain"],
  [path.join(root, "public", "demos", "mcpot-still.webp"), "mcpot-audit"],
];

const EVEN = "scale=trunc(iw/2)*2:trunc(ih/2)*2";
const sizeOf = async (file) => (await stat(file)).size;

async function probe(file) {
  const result = await run(ffmpeg, ["-hide_banner", "-i", file], { encoding: "utf8" }).catch(
    (error) => error,
  );
  const text = String(result.stderr ?? "");
  const [, clock = "0:0:0"] = text.split("Duration: ");
  const [hours, minutes, seconds] = clock.split(",")[0].split(":").map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}

await mkdir(videoDir, { recursive: true });
await mkdir(posterDir, { recursive: true });
await mkdir(stillDir, { recursive: true });

const report = {};
for (const { name, poster } of RECORDINGS) {
  const source = path.join(rawDir, `${name}.gif`);
  const mp4 = path.join(videoDir, `${name}.mp4`);
  const webm = path.join(videoDir, `${name}.webm`);
  const seconds = await probe(source);

  await run(ffmpeg, [
    "-y",
    "-i",
    source,
    "-an",
    "-vf",
    `${EVEN},format=yuv420p`,
    "-c:v",
    "libx264",
    "-preset",
    "veryslow",
    "-crf",
    "30",
    "-tune",
    "animation",
    "-movflags",
    "+faststart",
    mp4,
  ]);
  await run(ffmpeg, [
    "-y",
    "-i",
    source,
    "-an",
    "-vf",
    `${EVEN},format=yuv420p`,
    "-c:v",
    "libaom-av1",
    "-crf",
    "40",
    "-b:v",
    "0",
    "-cpu-used",
    "4",
    "-row-mt",
    "1",
    webm,
  ]);
  const smallerWebm = (await sizeOf(webm)) < (await sizeOf(mp4));
  if (!smallerWebm) await rm(webm);

  const raw = await readFile(source);
  const { pages = 1 } = await sharp(raw).metadata();
  const page = Math.min(pages - 1, Math.floor(pages * poster));
  const still = sharp(raw, { page, pages: 1 });
  const meta = await still.metadata();
  await writeFile(
    path.join(posterDir, `${name}.webp`),
    await still.webp({ quality: 88 }).toBuffer(),
  );

  report[name] = {
    width: meta.width,
    height: meta.height,
    seconds: Math.round(seconds),
    mp4: await sizeOf(mp4),
    webm: smallerWebm ? await sizeOf(webm) : 0,
    gif: await sizeOf(source),
  };
}

for (const [source, name] of STILLS) {
  const out = await sharp(await readFile(source))
    .webp({ quality: 88 })
    .toBuffer();
  await writeFile(path.join(stillDir, `${name}.webp`), out);
}

await writeFile(manifest, `${JSON.stringify(report, null, 2)}\n`);
console.log(report);
