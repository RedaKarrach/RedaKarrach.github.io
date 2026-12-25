/**
 * The terminal is an extra. Nothing of it is downloaded until a visitor asks
 * for it, from the footer button or with Ctrl+K (Cmd+K on a Mac).
 */

const SHORTCUT_KEY = "k";

async function openTerminal(): Promise<void> {
  const opener = document.querySelector<HTMLElement>("[data-terminal]");
  if (!opener) return;
  const terminal = await import("./terminal");
  terminal.open(opener);
}

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest("[data-terminal]")) void openTerminal();
});

document.addEventListener("keydown", (event) => {
  const chord = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
  if (!chord || event.key.toLowerCase() !== SHORTCUT_KEY) return;
  event.preventDefault();
  void openTerminal();
});
