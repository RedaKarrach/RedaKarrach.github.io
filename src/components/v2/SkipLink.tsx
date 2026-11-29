"use client";

import type { JSX } from "react";
import { useApp } from "@/lib/providers";

export function SkipLink(): JSX.Element {
  const { t } = useApp();
  return (
    <a
      href="#main"
      className="bg-gold text-ink fixed top-3 left-3 z-[100] -translate-y-24 rounded-full px-4 py-2 text-sm font-bold transition-transform focus:translate-y-0"
    >
      {t.a11y.skip}
    </a>
  );
}
