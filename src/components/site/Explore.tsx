"use client";

import { useState, type JSX } from "react";
import { caseCopy } from "@/content/cases";
import { tactics, techniques } from "@/content/coverage";
import { coverageHome, indexCopy, indexEntries, type Domain } from "@/content/home";
import type { AttackTechnique, CoverageSource } from "@/content/types";
import { useApp } from "@/lib/providers";
import { ToolsRow } from "./Mark";

type Shelf = Domain | "all";
const SHELVES: readonly Shelf[] = ["all", "cloud", "ai", "exposure"];

/** Every other project on one row each. The filter only hides rows; with JavaScript off all of them show. */
export function ProjectIndex(): JSX.Element {
  const { tl } = useApp();
  const [shelf, setShelf] = useState<Shelf>("all");
  const visible = indexEntries.filter((entry) => shelf === "all" || entry.domain === shelf);
  return (
    <section className="sec wrap" id="index" aria-labelledby="index-h">
      <h2 className="cond" id="index-h">
        {tl(indexCopy.title)}
      </h2>
      <div className="filter" role="group" aria-labelledby="filter-l">
        <span className="lbl" id="filter-l">
          {tl(indexCopy.filter)}
        </span>
        {SHELVES.map((item) => (
          <button
            key={item}
            className="tbtn"
            type="button"
            aria-pressed={shelf === item}
            onClick={() => {
              setShelf(item);
            }}
          >
            {item === "all" ? tl(indexCopy.all) : tl(indexCopy.domains[item])}
          </button>
        ))}
        <span className="vh" role="status">
          {visible.length} {tl(indexCopy.shown)}
        </span>
      </div>
      <ul className="idx" role="list">
        {indexEntries.map((entry) => (
          <li key={entry.id} hidden={!visible.includes(entry)}>
            <div>
              <h3>{entry.name}</h3>
              <p className="kindl">{tl(indexCopy.domains[entry.domain])}</p>
            </div>
            <div>
              <p className="q">{tl(entry.say)}</p>
              <ToolsRow tools={entry.stack} label={tl(caseCopy.tools)} />
            </div>
            <p className="links">
              {entry.repo && (
                <a className="more" href={entry.repo}>
                  {tl(indexCopy.repo)}
                  <span className="vh"> {entry.name}</span>
                </a>
              )}
              {entry.walkthrough && (
                <a className="more" href={entry.walkthrough}>
                  {tl(indexCopy.walkthrough)}
                  <span className="vh"> {entry.name}</span>
                </a>
              )}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** How each source is drawn: light blue for a lab run, navy for a tested rule, outline for live network detection. */
const CELL_CLASS: Readonly<Record<CoverageSource, string>> = {
  "soc-lab": "cell seen",
  detforge: "cell rule",
  recontool: "cell",
};
const KEY_CLASS: Readonly<Record<CoverageSource, string>> = {
  "soc-lab": "covkey seen",
  detforge: "covkey rule",
  recontool: "covkey",
};
const SOURCES: readonly CoverageSource[] = ["soc-lab", "detforge", "recontool"];

/** A small matrix: one row per tactic, one cell per technique, filled by where its proof comes from. */
export function Coverage(): JSX.Element {
  const { tl } = useApp();
  const [picked, setPicked] = useState<AttackTechnique | null>(null);
  const rows = tactics
    .map((tactic) => ({
      tactic,
      cells: techniques.filter((item) => item.tactics.includes(tactic)),
    }))
    .filter((row) => row.cells.length > 0);
  return (
    <section className="sec wrap" id="coverage" aria-labelledby="coverage-h">
      <h2 className="cond" id="coverage-h">
        {tl(coverageHome.title)}
      </h2>
      <p className="sub">{tl(coverageHome.sub)}</p>
      <div className="cov">
        <div className="covgrid">
          {rows.map((row) => (
            <div className="covrow" key={row.tactic}>
              <p id={`tactic-${row.tactic.replaceAll(" ", "-")}`}>
                {tl(coverageHome.tactics[row.tactic])}
              </p>
              <ul role="list" aria-labelledby={`tactic-${row.tactic.replaceAll(" ", "-")}`}>
                {row.cells.map((cell) => (
                  <li key={cell.id}>
                    <button
                      className={CELL_CLASS[cell.project]}
                      type="button"
                      aria-pressed={picked?.id === cell.id}
                      aria-label={`${cell.id}, ${cell.name}`}
                      onClick={() => {
                        setPicked(cell);
                      }}
                    >
                      {cell.id}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div>
          <ul className="covlegend">
            {SOURCES.map((source) => (
              <li key={source}>
                <span className={KEY_CLASS[source]} />
                {tl(coverageHome.key[source])}
              </li>
            ))}
          </ul>
          <div className="covsel" aria-live="polite">
            {picked ? (
              <>
                <p className="tid">{picked.id}</p>
                <p className="tname">{picked.name}</p>
                <p>{tl(picked.evidence)}</p>
              </>
            ) : (
              <p>{tl(coverageHome.pick)}</p>
            )}
          </div>
        </div>
      </div>
      <ul className="covlist" aria-label={tl(coverageHome.all)}>
        {techniques.map((item) => (
          <li key={item.id}>
            <b>{item.id}</b> {item.name}. {tl(item.evidence)}
          </li>
        ))}
      </ul>
    </section>
  );
}
