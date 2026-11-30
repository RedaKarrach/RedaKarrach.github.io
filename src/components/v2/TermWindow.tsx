import type { JSX, ReactNode } from "react";

interface Props {
  /** Working directory shown in the title bar, for example `~/loot`. */
  readonly path: string;
  /** Controls on the right of the title bar. */
  readonly actions?: ReactNode;
  readonly children: ReactNode;
  readonly className?: string;
  /** Drops `reda@casa:` on narrow screens to leave room for the actions. */
  readonly compact?: boolean;
}

/** `reda@casa:~$ ` as it appears in front of every command. */
export function Prompt(): JSX.Element {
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

/**
 * The one terminal window of the site. The boot sequence, the tool sessions and
 * the interactive shell all render inside this same frame.
 */
export function TermWindow({
  path,
  actions,
  children,
  className = "",
  compact = false,
}: Props): JSX.Element {
  return (
    <div
      className={`border-line-strong overflow-hidden rounded-lg border bg-[#0a0607] shadow-[0_30px_90px_-40px_rgba(0,0,0,0.9)] ${className}`}
    >
      <div className="border-line bg-coal flex h-9 items-center gap-4 border-b px-3 md:h-10 md:px-4">
        <p className="cond min-w-0 truncate font-mono text-xs">
          <span className={compact ? "hidden sm:inline" : undefined}>
            <span className="text-gold font-bold">reda@casa</span>
            <span className="text-dim">:</span>
          </span>
          <span className="text-ivory">{path}</span>
        </p>
        {actions && <div className="ml-auto flex shrink-0 items-center gap-4">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
