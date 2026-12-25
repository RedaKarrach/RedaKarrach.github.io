"use client";

import type { JSX } from "react";
import { findCase } from "@/content/cases";
import { CaseFilePage } from "./CaseFilePage";

/** Looks the case up on the client side, so the page ships its content once. */
export function CaseFileRoute({ slug }: { readonly slug: string }): JSX.Element | null {
  const file = findCase(slug);
  return file ? <CaseFilePage file={file} /> : null;
}
