import type { JSX } from "react";
import { brandOf, marks } from "@/content/brands";

interface MarkProps {
  /** Key of `marks` in brands.ts. */
  readonly id: string;
  readonly className?: string;
  /** Empty when the name is printed next to the mark. */
  readonly alt?: string;
}

const join = (...names: readonly (string | false | undefined)[]): string =>
  names.filter(Boolean).join(" ");

/** A tool's own logo file, at its own proportions, never recoloured. */
export function Mark({ id, className, alt = "" }: MarkProps): JSX.Element | null {
  const mark = marks[id];
  if (!mark) return null;
  return (
    <img
      className={join(className, mark.plate && "plate", mark.wordmark && "wordmark")}
      src={`/marks/${mark.file}`}
      width={mark.w}
      height={mark.h}
      alt={alt}
      decoding="async"
    />
  );
}

interface ToolsRowProps {
  /** Tool names as the content files write them. */
  readonly tools: readonly string[];
  readonly label: string;
}

/**
 * The Tools row of a project: each tool's mark followed by its name, in a plain
 * row. Libraries, formats and standards are text, and so is any tool whose
 * owner does not allow this use of its logo.
 */
export function ToolsRow({ tools, label }: ToolsRowProps): JSX.Element {
  return (
    <ul className="tools" aria-label={label}>
      {tools.map((tool) => {
        const brand = brandOf(tool);
        const mark = brand.mark && !brand.mark.diagramOnly ? brand.mark : undefined;
        const wordmark = mark?.wordmark === true;
        return (
          <li className="tool" key={tool}>
            {mark && (
              <img
                className={join(mark.plate && "plate", wordmark && "wordmark")}
                src={`/marks/${mark.file}`}
                width={mark.w}
                height={mark.h}
                alt={wordmark ? brand.label : ""}
                decoding="async"
              />
            )}
            {!wordmark && brand.label}
          </li>
        );
      })}
    </ul>
  );
}
