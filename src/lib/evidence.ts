import evidenceJson from "@/content/evidence.json";

/** One image the site shows, with the size its file really has. */
export interface Picture {
  readonly src: string;
  readonly w: number;
  readonly h: number;
}

const pictures: Readonly<Record<string, Picture>> = evidenceJson;

/**
 * Looks an image up by its key in evidence.json ("skyloop/response-proof",
 * "demos/trailhound-report-still", "soc-lab/11-thehive-case-t1053-1600").
 * The key may leave the ".webp" off.
 */
export function picture(key: string): Picture | undefined {
  return pictures[key] ?? pictures[`${key}.webp`];
}
