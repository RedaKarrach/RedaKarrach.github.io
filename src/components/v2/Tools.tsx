"use client";

import { useCallback, useEffect, useRef, useState, type JSX } from "react";
import { sectionCopy, tools, type Tool } from "@/content/site";
import { useMediaQuery, useReducedMotion } from "@/lib/hooks";
import { useApp } from "@/lib/providers";
import { SectionHead } from "./SectionHead";
import { TermWindow } from "./TermWindow";

const TONES: Record<string, string> = {
  bad: "text-rose font-bold",
  warn: "text-gold",
  ok: "text-ivory font-bold",
  dim: "text-dim",
};
const SEVERITY: Record<string, string> = {
  CRITICAL: "text-rose",
  HIGH: "text-gold",
};

/** Step value meaning the session has not run yet. */
const IDLE = -1;
const TYPE_MS = 34;
const LINE_MS = 240;
/** How much of the terminal must be on screen before a session starts by itself. */
const AUTORUN_AT = 0.45;
const WIDE_QUERY = "(min-width: 1024px)";
/**
 * The chapter that crosses this horizontal line of the viewport owns the
 * terminal. On narrow screens the terminal is pinned over the top third, so the
 * line sits lower. On screens too short to pin it (a phone held sideways) the
 * terminal scrolls away with the heading and the chapters read as plain text.
 */
const READ_LINE = { wide: "-55% 0px -45% 0px", narrow: "-64% 0px -36% 0px" } as const;

type Tab = "run" | "demo" | "report";

interface View {
  readonly active: number;
  readonly tab: Tab;
}

/** Types the command, then streams the output one line at a time. */
function RunPane({
  tool,
  instant,
  onSeen,
}: {
  readonly tool: Tool;
  /** Show the finished output at once: this session already ran. */
  readonly instant: boolean;
  readonly onSeen: (id: string) => void;
}): JSX.Element {
  const { tl } = useApp();
  const reduced = useReducedMotion();
  const { cmd, lines } = tool.demo;
  const total = cmd.length + lines.length;
  const [step, setStep] = useState(instant ? total : IDLE);
  const pane = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (step < 0) return;
    if (step >= total) {
      onSeen(tool.id);
      return;
    }
    const id = window.setTimeout(() => setStep(step + 1), step < cmd.length ? TYPE_MS : LINE_MS);
    return () => window.clearTimeout(id);
  }, [step, total, cmd.length, onSeen, tool.id]);

  useEffect(() => {
    const el = pane.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        const first = reduced ? total : 0;
        setStep((s) => (s === IDLE ? first : s));
        io.disconnect();
      },
      { threshold: AUTORUN_AT },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, total]);

  const typed = cmd.slice(0, Math.max(0, Math.min(step, cmd.length)));
  const shown = lines.slice(0, Math.max(0, step - cmd.length));
  const done = step >= total;

  return (
    <div
      ref={pane}
      className="cond flex h-full flex-col justify-end overflow-hidden p-4 font-mono text-[11px] leading-5 md:p-6 md:text-[13px] md:leading-7 lg:justify-start"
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
      {step === IDLE && <p className="text-dim">{tl(sectionCopy.tools.idle)}</p>}
    </div>
  );
}

function ReportPane({ report }: { readonly report: NonNullable<Tool["report"]> }): JSX.Element {
  return (
    <div className="term-scroll h-full overflow-y-auto p-4 md:p-6">
      <ul>
        {report.findings.map((f) => (
          <li key={f.id} className="border-line border-b py-2.5 first:pt-0">
            <p className={`cond font-mono text-[11px] font-bold ${SEVERITY[f.severity]}`}>
              {f.severity} {f.id}
            </p>
            <p className="text-ivory mt-0.5 text-sm leading-snug md:text-[15px]">{f.text}</p>
          </li>
        ))}
      </ul>
      <p className="cond text-rose mt-3 font-mono text-[11px] font-bold">BLAST RADIUS: CRITICAL</p>
      {report.radius.map((r) => (
        <p key={r.label} className="cond text-ivory mt-1 font-mono text-[11px] md:text-xs">
          <span className="text-gold">{r.label}</span> {r.value}
        </p>
      ))}
    </div>
  );
}

function Chapter({
  tool,
  index,
  on,
}: {
  readonly tool: Tool;
  readonly index: number;
  readonly on: boolean;
}): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.tools;
  return (
    <article
      id={`tool-${tool.id}`}
      data-tool-chapter={index}
      className="border-line scroll-mt-[19.5rem] border-t py-12 first:border-t-0 first:pt-2 lg:min-h-[78vh] lg:scroll-mt-4 lg:py-14 lg:first:pt-0"
    >
      <h3
        className={`wide text-[clamp(3.2rem,7.5vw,5.75rem)] leading-none transition-colors duration-500 ${
          on ? "text-gold" : "text-ivory"
        }`}
      >
        {tool.name}
      </h3>
      <p className="text-ivory mt-5 max-w-xl text-2xl leading-snug font-semibold md:text-[1.75rem]">
        {tl(tool.question)}
      </p>
      <p className="text-soft mt-5 max-w-xl">{tl(tool.body)}</p>
      <ul className="text-ivory border-line mt-7 max-w-xl border-b">
        {tool.points.map((p) => (
          <li key={p.en} className="border-line border-t py-3">
            {tl(p)}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex max-w-xl flex-wrap items-baseline justify-between gap-x-6">
        <p className="text-soft py-2 text-[15px]">{tool.stack.join(", ")}</p>
        <div className="flex gap-6">
          <a
            href={tool.repo}
            target="_blank"
            rel="noreferrer"
            className="text-ivory hover:text-gold py-2 font-bold underline-offset-4 hover:underline"
          >
            {tl(c.repo)} ↗
          </a>
          {tool.walkthrough && (
            <a
              href={tool.walkthrough}
              target="_blank"
              rel="noreferrer"
              className="text-ivory hover:text-gold py-2 underline-offset-4 hover:underline"
            >
              {tl(c.walkthrough)} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

/**
 * One terminal, four sessions. The window stays pinned while the chapters
 * scroll past, and the chapter crossing the read line decides which tool runs.
 */
export function Tools(): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.tools;
  const wide = useMediaQuery(WIDE_QUERY);
  const [view, setView] = useState<View>({ active: 0, tab: "run" });
  const [seen, setSeen] = useState<readonly string[]>([]);
  const [replays, setReplays] = useState(0);
  const chapters = useRef<HTMLDivElement>(null);

  const tool = tools[view.active];
  const tabs: readonly { id: Tab; label: string }[] = [
    { id: "run", label: tl(c.tabRun) },
    ...(tool.media ? [{ id: "demo" as const, label: tl(c.tabDemo) }] : []),
    ...(tool.report ? [{ id: "report" as const, label: tl(c.tabReport) }] : []),
  ];

  useEffect(() => {
    const root = chapters.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (!(hit?.target instanceof HTMLElement)) return;
        const index = Number(hit.target.dataset.toolChapter);
        setView((v) => (v.active === index ? v : { active: index, tab: "run" }));
      },
      { rootMargin: wide ? READ_LINE.wide : READ_LINE.narrow },
    );
    root.querySelectorAll("[data-tool-chapter]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [wide]);

  const onSeen = useCallback((id: string): void => {
    setSeen((s) => (s.includes(id) ? s : [...s, id]));
  }, []);

  const replay = (): void => {
    setSeen((s) => s.filter((id) => id !== tool.id));
    setReplays((n) => n + 1);
  };

  const jump = (id: string): void => {
    document.getElementById(`tool-${id}`)?.scrollIntoView({ block: "start" });
  };

  return (
    <section
      aria-labelledby="tools-title"
      id="tools"
      className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28"
    >
      <SectionHead id="tools-title" label={tl(c.kicker)} title={tl(c.title)} sub={tl(c.sub)} />

      <div className="lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="stage-pin bg-ink top-16 z-30 -mx-5 px-5 pt-2 pb-3 md:-mx-8 md:px-8 lg:top-24 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0">
          <TermWindow
            compact
            path={`~/${tool.id}`}
            actions={
              <div className="flex gap-4" role="tablist" aria-label={tl(c.stage)}>
                {tabs.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={view.tab === t.id}
                    onClick={() => setView((v) => ({ ...v, tab: t.id }))}
                    className={`py-2 text-[13px] font-semibold underline-offset-4 transition ${
                      view.tab === t.id
                        ? "text-ivory decoration-gold underline"
                        : "text-soft hover:text-ivory"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            }
          >
            <div
              className="h-[min(13.5rem,28dvh)] sm:h-[min(17rem,34dvh)] lg:h-[min(56vh,460px)]"
              role="tabpanel"
            >
              {view.tab === "run" && (
                <RunPane
                  key={`${tool.id}:${replays}`}
                  tool={tool}
                  instant={seen.includes(tool.id)}
                  onSeen={onSeen}
                />
              )}
              {view.tab === "demo" && tool.media && (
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
              {view.tab === "report" && tool.report && <ReportPane report={tool.report} />}
            </div>
            <div className="border-line flex items-center justify-between gap-3 border-t px-3 md:px-4">
              <ol
                className="cond flex min-w-0 gap-4 font-mono text-[11px] md:gap-6 md:text-xs"
                aria-label={tl(c.sessions)}
              >
                {tools.map((t, i) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => jump(t.id)}
                      aria-current={i === view.active ? "true" : undefined}
                      className={`-mx-1 px-1 py-3 underline-offset-4 transition ${
                        i === view.active
                          ? "text-gold font-bold underline"
                          : "text-soft hover:text-ivory"
                      }`}
                    >
                      {t.name}
                    </button>
                  </li>
                ))}
              </ol>
              {view.tab === "run" && (
                <button
                  type="button"
                  onClick={replay}
                  aria-label={tl(c.replay)}
                  className="text-ivory hover:text-gold -mr-2 shrink-0 px-2 py-2.5 text-sm font-semibold transition"
                >
                  <span className="hidden sm:inline">{tl(c.replay)} </span>
                  <span aria-hidden="true">↻</span>
                </button>
              )}
            </div>
          </TermWindow>
        </div>

        <div ref={chapters} className="mt-4 lg:mt-0">
          {tools.map((t, i) => (
            <Chapter key={t.id} tool={t} index={i} on={i === view.active} />
          ))}
        </div>
      </div>
    </section>
  );
}
