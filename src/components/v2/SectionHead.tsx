import type { JSX } from "react";

interface Props {
  /** What the section holds, in plain words. */
  readonly label: string;
  readonly title: string;
  readonly sub?: string;
  readonly id: string;
}

/**
 * Splits a title into words that rise out of a mask one after another when the
 * heading scrolls into view (see `.rise` in globals.css). The words stay real
 * text, so the heading reads normally to assistive technology and without JS.
 */
export function RiseWords({ text }: { readonly text: string }): JSX.Element {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="rise-word">
          <span>{word}</span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/** Section heading: a plain label, a large title that rises in, an optional lead. */
export function SectionHead({ label, title, sub, id }: Props): JSX.Element {
  return (
    <header className="mb-12 md:mb-16">
      <p className="reveal text-gold font-semibold">{label}</p>
      <h2
        id={id}
        className="rise wide mt-3 max-w-4xl text-[clamp(2.4rem,6vw,4.6rem)] leading-[0.98]"
      >
        <RiseWords text={title} />
      </h2>
      {sub && <p className="reveal d2 text-soft mt-5 max-w-2xl">{sub}</p>}
    </header>
  );
}
