import type { Lang } from "@/content/types";

export interface Prefs {
  readonly lang: Lang;
}

const LANG_KEY = "rk-lang";

/** What the server renders: French. The boot script in <head> corrects <html lang> before paint. */
const SERVER_PREFS: Prefs = { lang: "fr" };

const listeners = new Set<() => void>();
let cached: Prefs | null = null;

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* the preference simply does not persist */
  }
}

/** `<html lang>` is the source of truth: the boot script sets it from ?lang= or from storage. */
function read(): Prefs {
  const lang: Lang = document.documentElement.lang === "en" ? "en" : "fr";
  if (!cached || cached.lang !== lang) cached = { lang };
  return cached;
}

/**
 * Tiny external store for the language, consumed through useSyncExternalStore,
 * so the pre-hydration boot script and React never disagree.
 */
export const prefsStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: read,
  getServerSnapshot: (): Prefs => SERVER_PREFS,
  setLang(lang: Lang): void {
    document.documentElement.lang = lang;
    writeStorage(LANG_KEY, lang);
    listeners.forEach((listener) => {
      listener();
    });
  },
  stored: (): string | null => readStorage(LANG_KEY),
};
