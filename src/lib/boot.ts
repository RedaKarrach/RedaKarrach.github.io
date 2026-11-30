/**
 * Shared state of the terminal boot sequence. The class is set on <html> by the
 * inline script in layout.tsx before first paint, so the overlay never flashes.
 */
export const BOOT_CLASS = "booting";
/** Added while the overlay lifts away. */
export const BOOT_OUT_CLASS = "boot-out";
/** Fired on window when the overlay starts lifting: the hero may animate. */
export const BOOT_DONE_EVENT = "rk:boot-done";
/** Fired on window by the terminal's `boot` command to play the sequence again. */
export const BOOT_REPLAY_EVENT = "rk:boot-replay";

export const isBooting = (): boolean => document.documentElement.classList.contains(BOOT_CLASS);

/** Runs `cb` when the boot overlay hands off, or at once when it is not showing. */
export function onBootDone(cb: () => void): () => void {
  if (!isBooting()) {
    cb();
    return () => {};
  }
  window.addEventListener(BOOT_DONE_EVENT, cb, { once: true });
  return () => window.removeEventListener(BOOT_DONE_EVENT, cb);
}
