import type { ImageMetadata } from "astro";

const ROOT = "/src/assets/";

const modules = import.meta.glob<{ readonly default: ImageMetadata }>(
  "/src/assets/**/*.{png,jpg,webp}",
  { eager: true },
);

const stem = (path: string): string => path.slice(ROOT.length, path.lastIndexOf("."));

const byKey: ReadonlyMap<string, ImageMetadata> = new Map(
  Object.entries(modules).map(([path, module]) => [stem(path), module.default]),
);

/** Every image the pages may name, as "<folder>/<file stem>" under src/assets. */
export const imageKeys: readonly string[] = [...byKey.keys()];

export function image(key: string): ImageMetadata | undefined {
  return byKey.get(key);
}

/** The widths worth offering for an image: the wanted ones it is large enough for, and its own. */
export function widthsFor(meta: ImageMetadata, wanted: readonly number[]): number[] {
  const smaller = wanted.filter((width) => width < meta.width);
  return [...smaller, meta.width];
}
