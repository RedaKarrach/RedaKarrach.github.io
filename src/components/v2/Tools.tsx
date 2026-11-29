"use client";

import type { JSX, PointerEvent } from "react";
import { sectionCopy, tools, type Tool } from "@/content/site";
import { useApp } from "@/lib/providers";
import { SectionHead } from "./SectionHead";

const TONES: Record<string, string> = {
  bad: "text-rose font-bold",
  warn: "text-gold",
  ok: "text-ok",
  dim: "text-dim",
};

/** Moves the card's gold edge light under the pointer. */
export const trackPointer = (e: PointerEvent<HTMLElement>): void => {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
};

function ToolCard({ tool, index }: { readonly tool: Tool; readonly index: number }): JSX.Element {
  const { tl } = useApp();
  const c = sectionCopy.tools;
  return (
    <article
      onPointerMove={trackPointer}
      className={`glow-card reveal d${index} border-line bg-coal/80 flex flex-col overflow-hidden rounded-2xl border`}
    >
      <div className="type-block border-line border-b bg-[#0a0607] p-5 text-[12px] leading-6">
        <p className="type-line text-soft">
          <span className="text-gold font-bold">$</span>{" "}
          <span className="text-ivory">{tool.demo.cmd}</span>
        </p>
        {tool.demo.lines.map((line) => (
          <p
            key={line.text}
            className={`type-line cond whitespace-pre-wrap ${line.tone ? TONES[line.tone] : "text-soft"}`}
          >
            {line.text}
          </p>
        ))}
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <h3 className="wide text-ivory text-3xl font-extrabold tracking-[-0.04em]">{tool.name}</h3>
        <p className="text-gold mt-3 text-[15px] leading-snug font-bold">{tl(tool.question)}</p>
        <p className="cond text-soft mt-4 text-sm">{tl(tool.body)}</p>
        <ul className="cond text-ivory mt-5 space-y-2 text-sm">
          {tool.points.map((p) => (
            <li key={p.en} className="flex gap-3">
              <span className="text-gold" aria-hidden="true">
                →
              </span>
              {tl(p)}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-6">
          <ul className="cond text-dim flex flex-wrap gap-2 text-[11px]">
            {tool.stack.map((s) => (
              <li key={s} className="border-line rounded-full border px-2.5 py-1">
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex gap-4 text-sm">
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
                className="text-soft hover:text-gold underline-offset-4 hover:underline"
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
      <div className="grid gap-5 lg:grid-cols-3">
        {tools.map((tool, i) => (
          <ToolCard key={tool.id} tool={tool} index={i + 1} />
        ))}
      </div>
    </section>
  );
}
