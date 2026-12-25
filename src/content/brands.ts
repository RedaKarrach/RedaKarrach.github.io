import marksJson from "./marks.json";

/**
 * The one list of tool marks on the site.
 *
 * `marks` holds every official logo file in /public/marks, each fetched from
 * its owner (source, size and the owner's usage rules are recorded in
 * src/content/marks.sources.json). `brands` maps a tool name, as the content
 * files write it, to how it is shown: with its mark, or as plain text.
 *
 * A tool is plain text when it is a library, a format or a standard, or when
 * its owner's rules do not allow this kind of logo use (AWS logo, Claude,
 * Docker, Ollama). AWS service icons are kept for the map and the diagrams,
 * which is the use AWS permits; in a Tools row the AWS names are text.
 */
export interface Mark {
  readonly name: string;
  readonly file: string;
  readonly w: number;
  readonly h: number;
  /** The artwork already spells the name, so no text follows it. */
  readonly wordmark?: boolean;
  /** Drawn for a light ground: it sits on a white square. */
  readonly plate?: boolean;
  /** Only inside an architecture drawing (AWS's rule for its icons). */
  readonly diagramOnly?: boolean;
}

export const marks: Readonly<Record<string, Mark>> = marksJson;

export interface Brand {
  /** Key of `marks`; absent when the tool is shown as text. */
  readonly mark?: string;
  /** Name to print when it differs from the content's short form. */
  readonly label?: string;
}

export const brands: Readonly<Record<string, Brand>> = {
  Python: { mark: "python" },
  Wazuh: { mark: "wazuh" },
  Shuffle: { mark: "shuffle" },
  TheHive: { mark: "thehive" },
  Cortex: { mark: "cortex" },
  DuckDB: { mark: "duckdb" },
  "GitHub Actions": { mark: "github" },
  MCP: { mark: "mcp" },
  transformers: { mark: "huggingface", label: "Hugging Face transformers" },
  Scapy: { mark: "scapy" },
  React: { mark: "react" },
  "Kali Linux": { mark: "kali" },
  CloudTrail: { label: "AWS CloudTrail" },
};

/** The mark and the printed name for a tool as the content files name it. */
export function brandOf(tool: string): { readonly mark: Mark | undefined; readonly label: string } {
  const brand = brands[tool];
  const mark = brand?.mark ? marks[brand.mark] : undefined;
  return { mark, label: brand?.label ?? mark?.name ?? tool };
}
