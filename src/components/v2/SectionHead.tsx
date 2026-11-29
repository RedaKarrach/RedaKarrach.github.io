import type { JSX } from "react";

interface Props {
  readonly index: string;
  readonly kicker: string;
  readonly title: string;
  readonly sub?: string;
  readonly id: string;
}

/** Numbered section heading: `01 / kicker`, a large title, an optional lead. */
export function SectionHead({ index, kicker, title, sub, id }: Props): JSX.Element {
  return (
    <header className="mb-12 md:mb-16">
      <p className="reveal cond text-gold flex items-center gap-3 text-xs tracking-[0.25em] uppercase">
        <span className="text-dim">{index}</span>
        <span className="bg-line-strong h-px w-10" aria-hidden="true" />
        {kicker}
      </p>
      <h2
        id={id}
        className="reveal d1 wide mt-5 max-w-4xl text-[clamp(2rem,5vw,3.6rem)] leading-[1.02] font-extrabold tracking-[-0.035em]"
      >
        {title}
      </h2>
      {sub && <p className="reveal d2 text-soft mt-5 max-w-2xl">{sub}</p>}
    </header>
  );
}
