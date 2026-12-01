"use client";

import { useMemo, useState, type JSX } from "react";
import { tactics, techniques } from "@/content/coverage";
import { coverageCopy, sectionCopy } from "@/content/site";
import type { AttackTechnique, CoverageSource } from "@/content/types";
import { useApp } from "@/lib/providers";

export type Filter = CoverageSource | "all";

export const SOURCES: readonly CoverageSource[] = ["detforge", "soc-lab", "recontool"];

/** Cell look per source: solid wine for lab-validated, gold outline for rules, dashed for live network. */
const CELL: Record<CoverageSource, string> = {
  "soc-lab": "border-wine bg-wine text-ivory",
  detforge: "border-gold/60 bg-gold/5 text-gold",
  recontool: "border-dashed border-ivory/50 text-ivory",
};
const SWATCH: Record<CoverageSource, string> = {
  "soc-lab": "border-wine bg-wine",
  detforge: "border-gold/70 bg-gold/15",
  recontool: "border-dashed border-ivory/60",
};

/** Each technique sits under its first tactic so it appears once. */
const byTactic = (list: readonly AttackTechnique[]): Record<string, readonly AttackTechnique[]> =>
  Object.fromEntries(tactics.map((t) => [t, list.filter((x) => x.tactics[0] === t)]));

interface Props {
  readonly filter: Filter;
  readonly onFilter: (filter: Filter) => void;
  /** Source lit from outside (a lab row under the pointer); wins over the filter. */
  readonly lit: CoverageSource | null;
}

/**
 * ATT&CK coverage drawn as one row per tactic, so it fits a phone without
 * sideways scroll. A full-width block under the labs: the matrix on the left,
 * the selected technique's evidence on the right. Lights up with the labs.
 */
export function Coverage({ filter, onFilter, lit }: Props): JSX.Element {
  const { tl } = useApp();
  const [selected, setSelected] = useState<AttackTechnique>(techniques[0]);
  const grouped = useMemo(() => byTactic(techniques), []);
  const shown: Filter = lit ?? filter;
  const active = (t: AttackTechnique): boolean => shown === "all" || t.project === shown;

  return (
    <div
      id="coverage"
      data-spy="coverage"
      className="border-line mt-16 scroll-mt-28 border-t pt-14 md:mt-20 md:pt-20"
    >
      <h3
        id="coverage-title"
        className="wide text-ivory text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.02]"
      >
        {tl(coverageCopy.title)}
      </h3>
      <p className="text-soft mt-4 max-w-2xl">{tl(coverageCopy.sub)}</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16">
        <div>
          <div
            className="flex flex-wrap gap-x-6 text-[15px]"
            role="group"
            aria-label={tl(coverageCopy.filter)}
          >
            {(["all", ...SOURCES] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => onFilter(f)}
                className={`inline-flex items-center gap-2 py-2 text-left underline-offset-4 transition lg:py-1 ${
                  shown === f
                    ? "text-gold font-semibold underline"
                    : "text-ivory hover:text-gold font-medium"
                }`}
              >
                {f !== "all" && (
                  <span
                    className={`size-2.5 rounded-[2px] border ${SWATCH[f]}`}
                    aria-hidden="true"
                  />
                )}
                {f === "all" ? tl(coverageCopy.all) : tl(coverageCopy.sources[f])}
              </button>
            ))}
          </div>

          <div className="border-line mt-4 border-t">
            {tactics.map((tac) => (
              <div
                key={tac}
                className="border-line grid grid-cols-[6.25rem_minmax(0,1fr)] items-start gap-3 border-b py-1.5 sm:grid-cols-[10rem_minmax(0,1fr)]"
              >
                <p
                  className={`pt-2 text-xs leading-tight sm:text-sm ${
                    grouped[tac].length ? "text-ivory font-semibold" : "text-dim"
                  }`}
                >
                  {tac}
                </p>
                <ul className="grid min-h-9 grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                  {grouped[tac].map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setSelected(t)}
                        onFocus={() => setSelected(t)}
                        onClick={() => setSelected(t)}
                        aria-pressed={selected.id === t.id}
                        aria-label={`${t.id} ${t.name}`}
                        className={`cond w-full rounded-[3px] border px-1 py-2.5 text-center font-mono text-[11px] font-bold transition sm:text-xs ${CELL[t.project]} ${
                          active(t) ? "" : "opacity-20"
                        } ${selected.id === t.id ? "ring-gold ring-offset-ink ring-2 ring-offset-2" : ""}`}
                      >
                        {t.id}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:sticky lg:top-36 lg:self-start">
          <div className="min-h-[11rem]" aria-live="polite">
            <p className="text-gold text-[13px] font-semibold">
              {tl(coverageCopy.sources[selected.project])}
            </p>
            <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3">
              <span className="wide text-gold text-3xl">{selected.id}</span>
              <span className="text-ivory font-bold">{selected.name}</span>
            </p>
            <p className="text-soft mt-1 text-sm">
              {selected.tactics.join(", ")}.{" "}
              <a
                href={`https://attack.mitre.org/techniques/${selected.id.replace(".", "/")}/`}
                target="_blank"
                rel="noreferrer"
                className="text-ivory hover:text-gold inline-block py-2 font-semibold underline-offset-4 hover:underline"
              >
                MITRE ATT&amp;CK ↗
              </a>
            </p>
            <p className="text-ivory mt-2">{tl(selected.evidence)}</p>
          </div>
          <p className="border-line text-soft mt-4 border-t pt-3 text-[15px]">
            {techniques.length} {tl(coverageCopy.techniques)}. {tl(sectionCopy.tools.kicker)}:
            detforge. Labs: SOC, ReconTool.
          </p>
        </div>
      </div>
    </div>
  );
}
