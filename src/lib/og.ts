import { readFile } from "node:fs/promises";
import path from "node:path";
import { create, type Font } from "fontkit";
import sharp from "sharp";

/**
 * Draws a link-preview image: the page's title and one line about it, set in
 * the site's own typeface, over the attack path cut by the defense. Text is
 * turned into outlines here, so the picture is the same on every machine.
 */

const WIDTH = 1200;
const HEIGHT = 630;
const MARGIN = 72;
const GROUND = "#06080c";
const IVORY = "#e8edf4";
const RED = "#ff4757";
const BLUE = "#7cc0ff";

const NAME_SIZE = 32;
const NAME_WEIGHT = 620;
const NAME_Y = 112;
const TITLE_SIZE = 124;
const TITLE_LONG_SIZE = 88;
const TITLE_LONG_FROM = 12;
const TITLE_WEIGHT = 520;
const TITLE_Y = 290;
const SUB_SIZE = 37;
const SUB_WEIGHT = 500;
const SUB_Y = 372;
const SUB_LEADING = 48;
const SUB_LINES = 3;
const HOST_SIZE = 26;
const HOST_WEIGHT = 560;
const PATH_Y = 556;
const PATH_STROKE = 6;
const NODE_SIZE = 40;
const NODE_STROKE = 5;
const NODE_FIRST = 250;
const NODE_GAP = 220;
const NODE_COUNT = 3;
const BAR_X = 800;
const BAR_WIDTH = 16;
const BAR_HEIGHT = 96;
const HAIR_OPACITY = 0.28;
const HALF = 0.5;
const BOTH_SIDES = 2;
const PNG_EFFORT = 9;

interface Run {
  readonly text: string;
  readonly size: number;
  readonly x: number;
  readonly y: number;
}

export interface Preview {
  readonly owner: string;
  readonly title: string;
  readonly sub: string;
  readonly host: string;
}

const fontFile = path.join(process.cwd(), "assets", "fonts", "bricolage-grotesque-latin-var.woff2");
const loaded = readFile(fontFile);

async function face(weight: number): Promise<Font> {
  return create(await loaded).getVariation({ wght: weight });
}

function widthOf(font: Font, text: string, size: number): number {
  return (font.layout(text).advanceWidth * size) / font.unitsPerEm;
}

/** One line of text as SVG outlines, its baseline at `run.y`. */
function outline(font: Font, run: Run, fill: string): string {
  const scale = run.size / font.unitsPerEm;
  const layout = font.layout(run.text);
  const placed = layout.glyphs.reduce<{ readonly at: number; readonly parts: readonly string[] }>(
    (state, glyph, index) => {
      const shape = `<path transform="translate(${run.x + state.at * scale} ${run.y}) scale(${scale} ${-scale})" d="${glyph.path.toSVG()}"/>`;
      const advance = layout.positions[index]?.xAdvance ?? glyph.advanceWidth;
      return { at: state.at + advance, parts: [...state.parts, shape] };
    },
    { at: 0, parts: [] },
  );
  return `<g fill="${fill}">${placed.parts.join("")}</g>`;
}

/** Breaks a sentence into lines no wider than `room`, keeping whole words. */
function wrap(font: Font, text: string, size: number, room: number): readonly string[] {
  return text.split(" ").reduce<readonly string[]>((lines, word) => {
    const last = lines.at(-1);
    const joined = last === undefined ? word : `${last} ${word}`;
    return last !== undefined && widthOf(font, joined, size) > room
      ? [...lines, word]
      : [...lines.slice(0, -1), joined];
  }, []);
}

function attackPath(): string {
  const half = NODE_SIZE * HALF;
  const nodes = Array.from({ length: NODE_COUNT }, (_, index) => NODE_FIRST + index * NODE_GAP)
    .map(
      (x) =>
        `<rect x="${x - half}" y="${PATH_Y - half}" width="${NODE_SIZE}" height="${NODE_SIZE}" fill="${GROUND}" stroke="${RED}" stroke-width="${NODE_STROKE}"/>`,
    )
    .join("");
  return [
    `<line x1="${MARGIN}" y1="${PATH_Y}" x2="${BAR_X}" y2="${PATH_Y}" stroke="${RED}" stroke-width="${PATH_STROKE}"/>`,
    `<line x1="${BAR_X}" y1="${PATH_Y}" x2="${WIDTH - MARGIN}" y2="${PATH_Y}" stroke="${IVORY}" stroke-opacity="${HAIR_OPACITY}" stroke-width="${PATH_STROKE}"/>`,
    nodes,
    `<rect x="${BAR_X}" y="${PATH_Y - BAR_HEIGHT * HALF}" width="${BAR_WIDTH}" height="${BAR_HEIGHT}" fill="${BLUE}"/>`,
  ].join("");
}

export async function drawPreview(preview: Preview): Promise<Buffer> {
  const [nameFace, titleFace, subFace, hostFace] = await Promise.all([
    face(NAME_WEIGHT),
    face(TITLE_WEIGHT),
    face(SUB_WEIGHT),
    face(HOST_WEIGHT),
  ]);
  const room = WIDTH - MARGIN * BOTH_SIDES;
  const titleSize = preview.title.length > TITLE_LONG_FROM ? TITLE_LONG_SIZE : TITLE_SIZE;
  const subLines = wrap(subFace, preview.sub, SUB_SIZE, room).slice(0, SUB_LINES);
  const hostX = WIDTH - MARGIN - widthOf(hostFace, preview.host, HOST_SIZE);

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">`,
    `<rect width="${WIDTH}" height="${HEIGHT}" fill="${GROUND}"/>`,
    outline(nameFace, { text: preview.owner, size: NAME_SIZE, x: MARGIN, y: NAME_Y }, IVORY),
    outline(hostFace, { text: preview.host, size: HOST_SIZE, x: hostX, y: NAME_Y }, IVORY),
    outline(titleFace, { text: preview.title, size: titleSize, x: MARGIN, y: TITLE_Y }, IVORY),
    ...subLines.map((text, index) =>
      outline(subFace, { text, size: SUB_SIZE, x: MARGIN, y: SUB_Y + index * SUB_LEADING }, IVORY),
    ),
    attackPath(),
    "</svg>",
  ].join("");

  return sharp(Buffer.from(svg)).png({ compressionLevel: PNG_EFFORT, palette: true }).toBuffer();
}
