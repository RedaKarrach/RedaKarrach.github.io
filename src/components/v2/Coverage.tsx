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
 * ATT&CK coverage drawn as one row per tactic, so it fits a narrow column and a
 * phone without sideways scroll. Sits beside the labs and lights up with them.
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
      className="scroll-mt-24 lg:self-start lg:[@media(min-height:800px)]:sticky lg:[@media(min-height:800px)]:top-20"
    >
      <h3 id="coverage-title" className="wide text-ivory text-[1.7rem] leading-tight">
        {tl(coverageCopy.title)}
      </h3>
      <p className="text-soft mt-2 text-[15px]">{tl(coverageCopy.sub)}</p>

      <div
        className="mt-3 flex flex-wrap gap-x-5 text-[13px] lg:grid lg:grid-cols-2"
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
              <span className={`size-2.5 rounded-[2px] border ${SWATCH[f]}`} aria-hidden="true" />
            )}
            {f === "all" ? tl(coverageCopy.all) : tl(coverageCopy.sources[f])}
          </button>
        ))}
      </div>

      <div className="border-line mt-3 border-t">
        {tactics.map((tac) => (
          <div
            key={tac}
            className="border-line grid grid-cols-[6.25rem_minmax(0,1fr)] items-start gap-3 border-b py-[3px] sm:grid-cols-[8.5rem_minmax(0,1fr)]"
          >
            <p
              className={`pt-1 text-xs leading-tight ${
                grouped[tac].length ? "text-ivory font-semibold" : "text-dim"
              }`}
            >
              {tac}
            </p>
            <ul className="grid min-h-7 grid-cols-3 gap-2 sm:grid-cols-4 lg:gap-1.5">
              {grouped[tac].map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setSelected(t)}
                    onFocus={() => setSelected(t)}
                    onClick={() => setSelected(t)}
                    aria-pressed={selected.id === t.id}
                    aria-label={`${t.id} ${t.name}`}
                    className={`cond w-full rounded-[3px] border px-1 py-2.5 text-center font-mono text-[11px] font-bold transition lg:py-1 ${CELL[t.project]} ${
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

      <div className="mt-3 min-h-[9.25rem]" aria-live="polite">
        <p className="text-gold text-[13px] font-semibold">
          {tl(coverageCopy.sources[selected.project])}
        </p>
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3">
          <span className="wide text-gold text-2xl">{selected.id}</span>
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
        <p className="text-ivory mt-2 text-[15px]">{tl(selected.evidence)}</p>
      </div>
      <p className="border-line text-soft border-t pt-3 text-[13px]">
        {techniques.length} {tl(coverageCopy.techniques)}. {tl(sectionCopy.tools.kicker)}: detforge.
        Labs: SOC, ReconTool.
      </p>
    </div>
  );
}
