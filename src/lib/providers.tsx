"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type JSX,
  type ReactNode,
} from "react";
import { dictionaries, type Dict } from "@/content/i18n";
import type { L, Lang } from "@/content/types";
import { prefsStore } from "./prefs";

interface AppState {
  readonly lang: Lang;
  readonly setLang: (lang: Lang) => void;
  readonly t: Dict;
  /** Picks the current language from a bilingual string. */
  readonly tl: (l: L) => string;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { readonly children: ReactNode }): JSX.Element {
  const prefs = useSyncExternalStore(
    prefsStore.subscribe,
    prefsStore.getSnapshot,
    prefsStore.getServerSnapshot,
  );

  const value = useMemo<AppState>(() => {
    const { lang } = prefs;
    return {
      lang,
      setLang: prefsStore.setLang,
      t: dictionaries[lang],
      tl: (l: L): string => l[lang],
    };
  }, [prefs]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
