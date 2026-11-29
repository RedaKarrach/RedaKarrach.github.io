"use client";

import { useMemo, useState, type JSX } from "react";
import { tactics, techniques } from "@/content/coverage";
import { coverageCopy, sectionCopy } from "@/content/site";
import type { AttackTechnique, CoverageSource } from "@/content/types";
import { useApp } from "@/lib/providers";
import { SectionHead } from "./SectionHead";

type Filter = CoverageSource | "all";

const SOURCES: readonly CoverageSource[] = ["detforge", "soc-lab", "recontool"];

/** Cell look per source: solid wine for lab-validated, gold outline for rules, dashed for live network. */
const CELL: Record<CoverageSource, string> = {
  "soc-lab": "border-wine bg-wine text-ivory",
  detforge: "border-gold/60 bg-gold/5 text-gold",
  recontool: "border-dashed border-ivory/50 bg-ivory/[0.03] text-ivory",
};
const SWATCH: Record<CoverageSource, string> = {
  "soc-lab": "border-wine bg-wine",
  detforge: "border-gold/70 bg-gold/15",
  recontool: "border-dashed border-ivory/60",
};

/** Each technique sits under its first tactic so it appears once. */
const byTactic = (list: readonly AttackTechnique[]): Record<string, readonly AttackTechnique[]> =>
  Object.fromEntries(tactics.map((t) => [t, list.filter((x) => x.tactics[0] === t)]));

export function Coverage(): JSX.Element {
  const { tl } = useApp();
  const [filter, setFilter] = useState<Filter>("all");
  const [selected, setSelected] = useState<AttackTechnique>(techniques[0]);
  const grouped = useMemo(() => byTactic(techniques), []);
  const active = (t: AttackTechnique): boolean => filter === "all" || t.project === filter;

  return (
    <section
      aria-labelledby="coverage-title"
      id="coverage"
      className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28"
    >
      <SectionHead
        id="coverage-title"
        index="04"
        kicker={tl(coverageCopy.kicker)}
        title={tl(coverageCopy.title)}
        sub={tl(coverageCopy.sub)}
      />

      <div className="reveal mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter">
        {(["all", ...SOURCES] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`cond inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition ${
              filter === f
                ? "border-gold bg-gold text-ink"
                : "border-line text-soft hover:border-gold hover:text-gold"
            }`}
          >
            {f !== "all" && (
              <span className={`size-2.5 rounded-sm border ${SWATCH[f]}`} aria-hidden="true" />
            )}
            {f === "all" ? tl(coverageCopy.all) : tl(coverageCopy.sources[f])}
          </button>
        ))}
      </div>

      <div className="reveal grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="term-scroll border-line bg-coal/80 overflow-x-auto rounded-2xl border p-4 md:p-6">
          <div className="grid min-w-[860px] grid-cols-9 gap-2">
            {tactics.map((tac) => (
              <div key={tac}>
                <p
                  className={`cond mb-3 border-t pt-2 text-center text-[10.5px] leading-tight ${
                    grouped[tac].length ? "border-gold text-ivory" : "border-line text-dim"
                  }`}
                >
                  {tac}
                </p>
                <ul className="space-y-2">
                  {grouped[tac].map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setSelected(t)}
                        onFocus={() => setSelected(t)}
                        onClick={() => setSelected(t)}
                        aria-pressed={selected.id === t.id}
                        className={`w-full rounded-lg border px-1.5 py-2 text-center transition ${CELL[t.project]} ${
                          active(t) ? "opacity-100" : "opacity-15"
                        } ${selected.id === t.id ? "ring-gold ring-offset-coal ring-2 ring-offset-2" : "hover:-translate-y-0.5"}`}
                      >
                        <span className="block font-mono text-[11px] font-bold">{t.id}</span>
                        <span className="cond mt-0.5 block truncate text-[9.5px] opacity-80">
                          {t.name.split(": ").pop()}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <aside className="border-line bg-coal/80 rounded-2xl border p-6" aria-live="polite">
          <p className="cond text-dim text-[11px] tracking-[0.2em] uppercase">
            {tl(coverageCopy.sources[selected.project])}
          </p>
          <p className="wide text-gold mt-3 text-2xl font-extrabold">{selected.id}</p>
          <p className="text-ivory mt-2 font-bold">{selected.name}</p>
          <p className="cond text-dim mt-2 text-xs">{selected.tactics.join(" · ")}</p>
          <p className="cond text-soft mt-5 text-sm">{tl(selected.evidence)}</p>
          <a
            href={`https://attack.mitre.org/techniques/${selected.id.replace(".", "/")}/`}
            target="_blank"
            rel="noreferrer"
            className="cond text-ivory hover:text-gold mt-6 inline-block text-xs underline-offset-4 hover:underline"
          >
            MITRE ATT&amp;CK ↗
          </a>
          <p className="cond border-line text-dim mt-8 border-t pt-4 text-[11px]">
            {techniques.length} techniques · {tl(sectionCopy.tools.kicker)}: detforge · Labs: SOC,
            ReconTool
          </p>
        </aside>
      </div>
    </section>
  );
}
