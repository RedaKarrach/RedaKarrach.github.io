"use client";

import { useEffect, useRef, useState, type FormEvent, type JSX } from "react";
import { identity } from "@/content/identity";
import { focus, labs, terminal, tools } from "@/content/site";
import type { L, Lang } from "@/content/types";
import { useApp } from "@/lib/providers";
import { SectionHead } from "./SectionHead";

type Tone = "cmd" | "out" | "gold" | "dim" | "rose" | "ok";

interface Line {
  readonly text: string;
  readonly tone: Tone;
  readonly href?: string;
}

const out = (text: string, tone: Tone = "out", href?: string): Line => ({ text, tone, href });
const pick = (l: L, lang: Lang): string => l[lang];

const TOOL_COL = 10;
const PROJECT_COL = 20;

const SUGGESTIONS = ["whoami", "focus", "tools", "projects", "stack", "contact", "cv"] as const;

const STACK = [
  "offense   Burp Suite · Nmap · Hydra · Kali · OWASP Top 10",
  "cloud     AWS IAM & CloudTrail · Oracle Cloud · Docker",
  "defense   Wazuh · Shuffle · TheHive · Cortex · Sigma · ATT&CK",
  "code      Python · TypeScript · Django · React · Node · C · Java",
];

const HELP: Record<Lang, readonly string[]> = {
  fr: [
    "whoami     qui je suis",
    "focus      ce que je fais",
    "tools      mes outils open source",
    "projects   mes projets et labs",
    "stack      les outils que j'utilise",
    "contact    comment me joindre",
    "cv         ouvrir mon CV",
    "clear      effacer l'écran",
  ],
  en: [
    "whoami     who I am",
    "focus      what I do",
    "tools      my open-source tools",
    "projects   my projects and labs",
    "stack      what I work with",
    "contact    how to reach me",
    "cv         open my CV",
    "clear      clear the screen",
  ],
};

const run = (raw: string, lang: Lang): readonly Line[] | "clear" => {
  const cmd = raw.trim().toLowerCase();
  const fr = lang === "fr";
  const commands: Record<string, () => readonly Line[]> = {
    help: () => HELP[lang].map((h) => out(h)),
    whoami: () => [
      out(identity.name, "gold"),
      out(
        fr
          ? "Étudiant ingénieur en cybersécurité, 5e année, EMSI Casablanca."
          : "Cybersecurity engineering student, 5th year, EMSI Casablanca.",
      ),
    ],
    focus: () => [
      out(pick(focus, lang), "gold"),
      out(fr ? "Je construis des outils open source." : "I build open-source tools."),
    ],
    tools: () =>
      tools.flatMap((t) => [
        out(`${t.name.padEnd(TOOL_COL)} ${pick(t.question, lang)}`, "out"),
        out(`           ${t.repo}`, "dim", t.repo),
      ]),
    projects: () => labs.map((l) => out(`${l.title.padEnd(PROJECT_COL)} ${pick(l.tag, lang)}`)),
    stack: () => STACK.map((s) => out(s)),
    contact: () => [
      out(`email      ${identity.email}`, "out", `mailto:${identity.email}`),
      out(`linkedin   ${identity.linkedin}`, "out", identity.linkedin),
      out(`github     ${identity.github}`, "out", identity.github),
    ],
    cv: () => {
      window.open(identity.cvPath, "_blank", "noopener");
      return [out(fr ? "Ouverture du CV..." : "Opening the CV...", "ok", identity.cvPath)];
    },
    sudo: () => [
      out(
        fr
          ? "Bien essayé. Mais vous pouvez m'embaucher sans sudo : tapez contact."
          : "Nice try. You can hire me without sudo though: type contact.",
        "rose",
      ),
    ],
    ls: () => [out("about.txt  focus.txt  tools/  projects/  cv.pdf")],
    date: () => [out(new Date().toString())],
  };
  if (cmd === "") return [];
  if (cmd === "clear") return "clear";
  // First word of the command: "cat about.txt" gives "cat", "  help" gives "help" after trim.
  const key = cmd.split(" ")[0];
  const handler = commands[key];
  return handler
    ? handler()
    : [
        out(
          fr
            ? `commande introuvable : ${key}. Tapez help.`
            : `command not found: ${key}. Type help.`,
          "rose",
        ),
      ];
};

const TONE: Record<Tone, string> = {
  cmd: "text-ivory",
  out: "text-soft",
  gold: "text-gold font-bold",
  dim: "text-dim",
  rose: "text-rose",
  ok: "text-ok",
};

function Prompt(): JSX.Element {
  return (
    <span aria-hidden="true">
      <span className="text-gold font-bold">reda</span>
      <span className="text-dim">@</span>
      <span className="text-gold font-bold">casa</span>
      <span className="text-dim">:</span>
      <span className="text-rose">~</span>
      <span className="text-dim">$ </span>
    </span>
  );
}

export function Terminal(): JSX.Element {
  const { tl, lang } = useApp();
  const [history, setHistory] = useState<readonly Line[]>([]);
  const [value, setValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [welcome, setWelcome] = useState(true);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [history]);

  const submit = (cmd: string): void => {
    const result = run(cmd, lang);
    if (result === "clear") {
      setHistory([]);
      setWelcome(false);
      return;
    }
    setHistory((h) => [...h, out(cmd, "cmd"), ...result]);
  };

  const onSubmit = (e: FormEvent): void => {
    e.preventDefault();
    submit(value);
    setValue("");
  };

  return (
    <section
      aria-labelledby="terminal-title"
      id="terminal"
      className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28"
    >
      <SectionHead
        id="terminal-title"
        index="01"
        kicker={tl(terminal.kicker)}
        title={tl(terminal.title)}
        sub={tl(terminal.sub)}
      />
      <div className="reveal border-line overflow-hidden rounded-2xl border bg-[#0a0607] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
        <div className="border-line bg-coal flex items-center gap-4 border-b px-4 py-3">
          <span className="flex gap-2" aria-hidden="true">
            <span className="size-3 rounded-full bg-[#3a2a2e]" />
            <span className="size-3 rounded-full bg-[#3a2a2e]" />
            <span className="size-3 rounded-full bg-[#3a2a2e]" />
          </span>
          <span className="cond border-line text-ivory rounded-md border bg-[#0a0607] px-3 py-1 text-xs">
            <span className="text-gold">&gt;_</span> {identity.name}
          </span>
        </div>
        <div
          ref={scrollRef}
          className="term-scroll h-[320px] overflow-y-auto p-5 text-[13px] leading-6 md:h-[360px] md:p-7 md:text-sm"
          onClick={() => inputRef.current?.focus()}
          role="log"
          aria-live="polite"
        >
          {welcome && (
            <p className="text-dim">
              {lang === "fr"
                ? "Bienvenue. Tapez help pour voir les commandes."
                : "Welcome. Type help to see the commands."}
            </p>
          )}
          {history.map((line, i) =>
            line.tone === "cmd" ? (
              <p key={i} className="whitespace-pre-wrap">
                <Prompt />
                <span className="text-ivory">{line.text}</span>
              </p>
            ) : (
              <p key={i} className={`whitespace-pre-wrap ${TONE[line.tone]}`}>
                {line.href ? (
                  <a
                    href={line.href}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-gold underline-offset-4 hover:underline"
                  >
                    {line.text}
                  </a>
                ) : (
                  line.text
                )}
              </p>
            ),
          )}
          <form onSubmit={onSubmit} className="flex items-center">
            <Prompt />
            <label htmlFor="term-input" className="sr-only">
              {tl(terminal.inputLabel)}
            </label>
            <input
              id="term-input"
              ref={inputRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder={tl(terminal.placeholder)}
              className="text-ivory caret-gold placeholder:text-dim ml-2 min-w-0 flex-1 bg-transparent outline-none"
            />
          </form>
        </div>
        <div className="border-line bg-coal flex flex-wrap gap-2 border-t px-4 py-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => submit(s)}
              className="cond border-line text-soft hover:border-gold hover:text-gold rounded-full border px-3 py-1.5 text-xs transition"
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
