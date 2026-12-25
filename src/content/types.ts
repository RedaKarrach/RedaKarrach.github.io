export const LANGS = ["fr", "en"] as const;

export type Lang = (typeof LANGS)[number];

export type {
  CaseFile,
  CaseRow,
  CaseShot,
  CaseTable,
  Certification,
  CoverageCell,
  CoverageSource,
  DiaBox,
  Domain,
  IndexEntry,
  KeyState,
  L,
  PathEntry,
  ProofLine,
  ReplayStep,
} from "./schema";
