"use client";

import { useEffect, useRef, useState, type JSX, type PointerEvent } from "react";
import { sectionCopy, tools, type Tool } from "@/content/site";
import { useReducedMotion } from "@/lib/hooks";
import { useApp } from "@/lib/providers";
import { SectionHead } from "./SectionHead";

const TONES: Record<string, string> = {
  bad: "text-rose font-bold",
  warn: "text-gold",
  ok: "text-ok",
  dim: "text-dim",
};
const SEVERITY: Record<string, string> = {
  CRITICAL: "border-rose text-rose",
  HIGH: "border-gold text-gold",
};

/** Step value meaning the terminal has not run yet. */
const IDLE = -1;
const TYPE_MS = 34;
const LINE_MS = 240;
/** How much of the pane must be on screen before it runs by itself. */
const AUTORUN_AT = 0.45;
/** Cards per row on wide screens, used to stagger the reveal by column. */
const COLUMNS = 2;

type Tab = "run" | "demo" | "report";

/** Moves the card's gold edge light under the pointer. */
export const trackPointer = (e: PointerEvent<HTMLElement>): void => {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
};

/** Types the command, then streams the output one line at a time. */
function RunPane({ tool }: { readonly tool: Tool }): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.tools;
  const reduced = useReducedMotion();
  const { cmd, lines } = tool.demo;
  const total = cmd.length + lines.length;
  const [step, setStep] = useState(IDLE);
  const pane = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (step < 0 || step >= total) return;
    const id = window.setTimeout(() => setStep(step + 1), step < cmd.length ? TYPE_MS : LINE_MS);
    return () => window.clearTimeout(id);
  }, [step, total, cmd.length]);

  useEffect(() => {
    const el = pane.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        const start = reduced ? total : 0;
        setStep((s) => (s === IDLE ? start : s));
        io.disconnect();
      },
      { threshold: AUTORUN_AT },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, total]);

  const typed = cmd.slice(0, Math.max(0, Math.min(step, cmd.length)));
  const shown = lines.slice(0, Math.max(0, step - cmd.length));
  const running = step >= 0 && step < total;
  const done = step >= total;

  return (
    <div ref={pane} className="flex h-full flex-col">
      <div
        className="flex-1 overflow-hidden p-5 font-mono text-[12px] leading-6"
        aria-live="polite"
      >
        <p className="text-ivory">
          <span className="text-gold font-bold">$</span> {typed}
          {!done && <span className="caret" aria-hidden="true" />}
        </p>
        {shown.map((line) => (
          <p
            key={line.text}
            className={`whitespace-pre-wrap ${line.tone ? TONES[line.tone] : "text-soft"}`}
          >
            {line.text}
          </p>
        ))}
        {step === IDLE && <p className="text-dim">{tl(c.idle)}</p>}
      </div>
      <div className="border-line flex items-center justify-between border-t px-5 py-3">
        <span className="text-dim font-mono text-[11px]">~/{tool.id}</span>
        <button
          type="button"
          onClick={() => setStep(reduced ? total : 0)}
          disabled={running}
          className="text-ivory hover:text-gold disabled:text-dim text-sm font-bold transition"
        >
          {done ? tl(c.replay) : tl(c.run)} <span aria-hidden="true">{done ? "↻" : "▸"}</span>
        </button>
      </div>
    </div>
  );
}

function ReportPane({ report }: { readonly report: NonNullable<Tool["report"]> }): JSX.Element {
  return (
    <div className="h-full space-y-3 overflow-hidden p-5">
      {report.findings.map((f) => (
        <div key={f.id} className={`bg-panel/70 border-l-2 py-2 pr-3 pl-4 ${SEVERITY[f.severity]}`}>
          <p className="font-mono text-[11px] font-bold tracking-wide">
            {f.severity} · {f.id}
          </p>
          <p className="text-ivory mt-1 text-[15px] leading-snug">{f.text}</p>
        </div>
      ))}
      <div className="border-rose/40 bg-wine-deep/60 rounded-lg border p-4">
        <p className="text-rose font-mono text-[11px] font-bold tracking-wide">
          BLAST RADIUS: CRITICAL
        </p>
        {report.radius.map((r) => (
          <p key={r.label} className="text-ivory mt-2 font-mono text-[12px]">
            <span className="text-gold">{r.label}</span> {r.value}
          </p>
        ))}
      </div>
    </div>
  );
}

function ToolCard({ tool, index }: { readonly tool: Tool; readonly index: number }): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.tools;
  const [tab, setTab] = useState<Tab>("run");
  const tabs: readonly { id: Tab; label: string }[] = [
    { id: "run", label: tl(c.tabRun) },
    ...(tool.media ? [{ id: "demo" as const, label: tl(c.tabDemo) }] : []),
    ...(tool.report ? [{ id: "report" as const, label: tl(c.tabReport) }] : []),
  ];

  return (
    <article
      onPointerMove={trackPointer}
      className={`glow-card reveal d${index} border-line bg-coal/80 flex flex-col overflow-hidden rounded-2xl border`}
    >
      <div className="border-line border-b bg-[#0a0607]">
        <div className="border-line flex items-center gap-5 border-b px-5" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`-mb-px border-b-2 py-3 text-sm font-semibold transition ${
                tab === t.id
                  ? "border-gold text-ivory"
                  : "text-soft hover:text-ivory border-transparent"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="h-[330px]" role="tabpanel">
          {tab === "run" && <RunPane tool={tool} />}
          {tab === "demo" && tool.media && (
            // Animated WebP served as-is: the static export has no image optimizer.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={tool.media.src}
              width={tool.media.width}
              height={tool.media.height}
              alt={tl(tool.media.alt)}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain p-3"
            />
          )}
          {tab === "report" && tool.report && <ReportPane report={tool.report} />}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 md:p-8">
        <h3 className="wide text-ivory text-4xl">{tool.name}</h3>
        <p className="text-gold mt-3 text-lg leading-snug font-semibold">{tl(tool.question)}</p>
        <p className="text-soft mt-4">{tl(tool.body)}</p>
        <ul className="text-ivory mt-5 space-y-2 text-[15px]">
          {tool.points.map((p) => (
            <li key={p.en} className="flex gap-3">
              <span className="text-gold" aria-hidden="true">
                →
              </span>
              {tl(p)}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-7">
          <p className="text-soft font-mono text-[12px]">{tool.stack.join("  /  ")}</p>
          <div className="flex gap-5 text-[15px]">
            <a
              href={tool.repo}
              target="_blank"
              rel="noreferrer"
              className="text-ivory hover:text-gold font-bold underline-offset-4 hover:underline"
            >
              {tl(c.repo)} ↗
            </a>
            {tool.walkthrough && (
              <a
                href={tool.walkthrough}
                target="_blank"
                rel="noreferrer"
                className="text-ivory hover:text-gold underline-offset-4 hover:underline"
              >
                {tl(c.walkthrough)} ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function Tools(): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.tools;
  return (
    <section
      aria-labelledby="tools-title"
      id="tools"
      className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28"
    >
      <SectionHead
        id="tools-title"
        index="02"
        kicker={tl(c.kicker)}
        title={tl(c.title)}
        sub={tl(c.sub)}
      />
      <div className="grid gap-5 md:grid-cols-2">
        {tools.map((tool, i) => (
          <ToolCard key={tool.id} tool={tool} index={(i % COLUMNS) + 1} />
        ))}
      </div>
    </section>
  );
}
