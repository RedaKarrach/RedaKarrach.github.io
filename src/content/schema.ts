import { z } from "astro/zod";

/**
 * The shape of everything the pages print. src/content/index.ts parses every
 * content file with these schemas when the site is built, so a missing
 * translation, an em dash, an unknown image or a dead internal link stops the
 * build instead of reaching a reader.
 */

const EM_DASH = "\u2014";

const text = z
  .string()
  .trim()
  .min(1)
  .refine((value) => !value.includes(EM_DASH), { error: "no em dash in copy" });

/** A string in both languages. French is the default language of the site. */
export const l = z.strictObject({ fr: text, en: text });

const LINK_STARTS = ["https://", "/", "#", "mailto:"] as const;
const href = z.string().refine((value) => LINK_STARTS.some((start) => value.startsWith(start)), {
  error: "a link is https, a site path, an anchor or mailto",
});

const DIGITS = "0123456789";
const SLUG_CHARS = `abcdefghijklmnopqrstuvwxyz${DIGITS}-`;
const TECHNIQUE_DIGITS = 4;
const SUB_TECHNIQUE_DIGITS = 3;

const madeOf = (value: string, allowed: string): boolean =>
  value.length > 0 && [...value].every((char) => allowed.includes(char));

/** "T1078" or "T1078.004": the letter T, four digits, and an optional three-digit part. */
function isTechniqueId(value: string): boolean {
  const [main = "", sub, ...rest] = value.slice(1).split(".");
  const mainOk = value.startsWith("T") && main.length === TECHNIQUE_DIGITS && madeOf(main, DIGITS);
  const subOk = sub === undefined || (sub.length === SUB_TECHNIQUE_DIGITS && madeOf(sub, DIGITS));
  return mainOk && subOk && rest.length === 0;
}

const technique = z.string().refine(isTechniqueId, { error: "an ATT&CK technique ID" });

/** Lower-case letters, digits and hyphens: what a URL segment or an element id may hold. */
const slug = z.string().refine((value) => madeOf(value, SLUG_CHARS), {
  error: "lower-case letters, digits and hyphens only",
});

export const keyState = z.enum(["active", "flagged", "disabled"]);

export const replayStep = z.strictObject({
  intruder: z.strictObject({
    say: l,
    cmds: z.array(text).optional(),
    err: text.optional(),
    note: l.optional(),
    services: z.array(text),
  }),
  keyState,
  defense: z.strictObject({
    kind: z.enum(["alert", "crit", "act", "report"]),
    marks: z.array(text),
    by: l.optional(),
    say: l,
    facts: z.array(l).min(1),
    out: z.array(text).optional(),
  }),
  techniques: z.array(z.strictObject({ id: technique, name: text })),
  answer: l,
  shot: z.strictObject({ file: text.optional(), alt: l, caption: l }),
});

const proofLink = z.strictObject({
  label: l,
  href: href.optional(),
  shot: text.optional(),
});

const caseRow = z.strictObject({
  move: l,
  techniques: z.union([z.string(), l]),
  answer: l,
  kind: z.enum(["alert", "act"]),
  proof: proofLink.optional(),
});

const caseTable = z.strictObject({
  title: l,
  intro: l.optional(),
  moveHead: l,
  answerHead: l,
  techHead: l.optional(),
  rows: z.array(caseRow).min(1),
});

const diaBox = z.strictObject({
  side: z.enum(["atk", "def", "out"]),
  marks: z.array(text).optional(),
  title: l,
  sub: l.optional(),
});

const caseShot = z.strictObject({
  id: text,
  file: text.optional(),
  video: text.optional(),
  alt: l,
  caption: l,
  wide: z.boolean().optional(),
  href: href.optional(),
});

export const caseFile = z.strictObject({
  slug,
  title: text,
  long: z.boolean().optional(),
  weight: z.enum(["big", "mid", "small", "line"]),
  kind: l,
  line: l,
  description: l,
  facts: z.array(z.strictObject({ k: l, v: l, side: z.enum(["i", "d"]).optional() })).min(1),
  problem: l,
  built: l,
  pathTitle: l.optional(),
  tables: z.array(caseTable),
  dia: z.strictObject({ logs: l, boxes: z.array(diaBox).min(1) }),
  /** A drawing shown on wide screens, above the list that says the same in words. */
  drawing: z.enum(["skyloop"]).optional(),
  shots: z.array(caseShot),
  shotsNote: l,
  results: z.array(l).min(1),
  limits: z.array(l).min(1),
  role: l,
  links: z.array(z.strictObject({ label: l, href })).min(1),
  tools: z.array(text).min(1),
  cover: text.optional(),
  coverVideo: text.optional(),
  repos: z.array(z.strictObject({ name: text, url: href, language: text })).min(1),
  oldAnchors: z.array(text).optional(),
});

export const domain = z.enum(["cloud", "offense", "detection", "ai"]);

export const indexEntry = z.strictObject({
  id: slug,
  name: text,
  domains: z.array(domain).min(1),
  say: l,
  links: z.array(z.strictObject({ label: l, href })).min(1),
  language: text.optional(),
});

export const proofLine = z.strictObject({
  say: l,
  links: z.array(z.strictObject({ label: l, href })).min(1),
});

export const coverageSource = z.enum(["ci", "lab", "sample"]);

export const coverageCell = z.strictObject({
  id: technique,
  name: text,
  tactics: z.array(text).min(1),
  source: coverageSource,
  from: text,
  evidence: l,
  href,
});

export const pathEntry = z.strictObject({
  period: text,
  title: l,
  org: l,
  place: text.optional(),
  bullets: z.array(l).optional(),
});

export const certification = z.strictObject({
  name: text,
  issuer: text,
  year: text,
  verify: z.url().startsWith("https://").optional(),
});

export type L = z.infer<typeof l>;
export type KeyState = z.infer<typeof keyState>;
export type ReplayStep = z.infer<typeof replayStep>;
export type CaseFile = z.infer<typeof caseFile>;
export type CaseTable = z.infer<typeof caseTable>;
export type CaseRow = z.infer<typeof caseRow>;
export type CaseShot = z.infer<typeof caseShot>;
export type DiaBox = z.infer<typeof diaBox>;
export type Domain = z.infer<typeof domain>;
export type IndexEntry = z.infer<typeof indexEntry>;
export type ProofLine = z.infer<typeof proofLine>;
export type CoverageSource = z.infer<typeof coverageSource>;
export type CoverageCell = z.infer<typeof coverageCell>;
export type PathEntry = z.infer<typeof pathEntry>;
export type Certification = z.infer<typeof certification>;
