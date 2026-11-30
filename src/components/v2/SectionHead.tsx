import type { JSX } from "react";

interface Props {
  /** What the section holds, in plain words. */
  readonly label: string;
  readonly title: string;
  readonly sub?: string;
  readonly id: string;
}

/** Section heading: a plain label, a large title, an optional lead. */
export function SectionHead({ label, title, sub, id }: Props): JSX.Element {
  return (
    <header className="mb-12 md:mb-16">
      <p className="reveal text-gold font-semibold">{label}</p>
      <h2
        id={id}
        className="reveal d1 wide mt-3 max-w-4xl text-[clamp(2.4rem,6vw,4.6rem)] leading-[0.98]"
      >
        {title}
      </h2>
      {sub && <p className="reveal d2 text-soft mt-5 max-w-2xl">{sub}</p>}
    </header>
  );
}
