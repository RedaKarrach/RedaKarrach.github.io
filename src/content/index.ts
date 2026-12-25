import { z } from "astro/zod";
import { imageKeys } from "@/lib/images";
import { marks } from "./brands";
import { caseCopy, cases as rawCases } from "./cases";
import {
  coverageCells as rawCells,
  coverageCopy,
  coverageTactics,
  COVERAGE_SOURCES,
} from "./coverage";
import { DOMAINS, indexCopy, indexEntries as rawEntries, proofCopy, workCopy } from "./home";
import { identity } from "./identity";
import mediaJson from "./media.json";
import {
  certifications as rawCertifications,
  courses,
  extras,
  languages,
  path as rawPath,
  pathCopy,
} from "./path";
import { MASKED_KEY, replayCopy, replaySteps as rawSteps } from "./replay";
import {
  caseFile,
  certification,
  coverageCell,
  indexEntry,
  l,
  pathEntry,
  proofLine,
  replayStep,
} from "./schema";
import type { CaseFile } from "./types";

/**
 * The one door to the content. Everything the pages print is parsed here with
 * the schemas, then cross-checked: an image, a recording, a mark or an
 * internal address that does not exist stops the build with its name.
 */

export interface Recording {
  readonly width: number;
  readonly height: number;
  readonly seconds: number;
  readonly mp4: number;
  readonly webm: number;
}

export const recordings: Readonly<Record<string, Recording>> = mediaJson;

export const cases = z.array(caseFile).parse(rawCases);
export const replaySteps = z.array(replayStep).parse(rawSteps);
export const coverageCells = z.array(coverageCell).parse(rawCells);
export const indexEntries = z.array(indexEntry).parse(rawEntries);
export const path = z.array(pathEntry).parse(rawPath);
export const certifications = z.array(certification).parse(rawCertifications);
z.array(proofLine).parse(proofCopy.lines);
z.array(l).parse([courses, ...extras, ...languages]);

/**
 * Other repositories of the same account publish on this domain under these
 * first path segments. A page of this site must never take one of them.
 */
const TAKEN_PATHS: readonly string[] = [
  "loot",
  "keyleak",
  "trailhound",
  "detforge",
  "taintline",
  "mcpot",
  "footprint",
  "redbench",
  "urlphishingdetector",
  "ai-for-packet-classification",
  "soc-llm-bench",
  "networkreconnaissancetool",
  "redbounty",
  "promptwall",
];

/** First path segments this site owns. Case pages live under /work/. */
export const OWN_SEGMENTS: readonly string[] = ["work", "colophon", "en", "og", "cv", "media"];

const pages: readonly string[] = ["/", "/colophon/", ...cases.map((file) => `/work/${file.slug}/`)];
const files: readonly string[] = [identity.cvPath];
const anchors: readonly string[] = [
  "proof",
  "work",
  "labs",
  "tools",
  "index",
  "coverage",
  "path",
  "contact",
];

function internalLinkProblem(href: string): string | undefined {
  if (href.startsWith("#")) {
    return anchors.includes(href.slice(1)) ? undefined : `unknown anchor ${href}`;
  }
  if (!href.startsWith("/")) return undefined;
  const [page = "", anchor] = href.split("#");
  const known = pages.includes(page) || files.includes(page);
  const anchorOk = anchor === undefined || page !== "/" || anchors.includes(anchor);
  return known && anchorOk ? undefined : `dead internal link ${href}`;
}

function caseProblems(file: CaseFile): string[] {
  const shotIds = file.shots.map((shot) => shot.id);
  const imagesNamed = [file.cover, ...file.shots.map((shot) => shot.file)].flatMap((key) =>
    key === undefined ? [] : [key],
  );
  const videosNamed = [file.coverVideo, ...file.shots.map((shot) => shot.video)].flatMap((key) =>
    key === undefined ? [] : [key],
  );
  const marksNamed = file.dia.boxes.flatMap((box) => box.marks ?? []);
  const proofs = file.tables.flatMap((table) => table.rows.flatMap((row) => row.proof ?? []));
  const hrefs = [
    ...file.links.map((link) => link.href),
    ...file.shots.flatMap((shot) => shot.href ?? []),
    ...proofs.flatMap((proof) => proof.href ?? []),
  ];
  return [
    ...imagesNamed.filter((key) => !imageKeys.includes(key)).map((key) => `unknown image ${key}`),
    ...videosNamed.filter((key) => !(key in recordings)).map((key) => `unknown recording ${key}`),
    ...marksNamed.filter((key) => !(key in marks)).map((key) => `unknown mark ${key}`),
    ...proofs
      .flatMap((proof) => proof.shot ?? [])
      .filter((id) => !shotIds.includes(id))
      .map((id) => `proof points at a missing capture ${id}`),
    ...hrefs.flatMap((href) => internalLinkProblem(href) ?? []),
  ].map((problem) => `${file.slug}: ${problem}`);
}

const replayProblems: readonly string[] = replaySteps.flatMap((step, index) => {
  const named = [...step.intruder.services, ...step.defense.marks];
  const image = step.shot.file;
  return [
    ...named.filter((key) => !(key in marks)).map((key) => `unknown mark ${key}`),
    ...(image !== undefined && !imageKeys.includes(image) ? [`unknown image ${image}`] : []),
  ].map((problem) => `replay step ${index + 1}: ${problem}`);
});

const homeLinks: readonly string[] = [
  ...proofCopy.lines.flatMap((line) => line.links.map((link) => link.href)),
  ...indexEntries.flatMap((entry) => entry.links.map((link) => link.href)),
  ...coverageCells.map((cell) => cell.href),
];

const tacticProblems: readonly string[] = coverageCells.flatMap((cell) =>
  cell.tactics
    .filter((tactic) => !coverageTactics.includes(tactic))
    .map((tactic) => `${cell.id}: unknown tactic ${tactic}`),
);

const problems: readonly string[] = [
  ...cases.flatMap(caseProblems),
  ...replayProblems,
  ...homeLinks.flatMap((href) => internalLinkProblem(href) ?? []),
  ...tacticProblems,
  ...OWN_SEGMENTS.filter((segment) => TAKEN_PATHS.includes(segment)).map(
    (segment) => `/${segment}/ is taken on this domain`,
  ),
];

if (problems.length > 0) {
  throw new Error(`Content check failed:\n${problems.join("\n")}`);
}

export {
  caseCopy,
  courses,
  coverageCopy,
  coverageTactics,
  COVERAGE_SOURCES,
  DOMAINS,
  extras,
  identity,
  indexCopy,
  languages,
  MASKED_KEY,
  pathCopy,
  proofCopy,
  replayCopy,
  workCopy,
};
