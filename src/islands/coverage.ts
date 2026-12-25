/**
 * The coverage matrix. Each cell is a link to its evidence. With this file,
 * the first activation of a cell shows what the technique is and how it was
 * checked, next to the matrix, with the same link; a modified click (new tab)
 * and a second activation go straight to the evidence.
 */

export {};

const PICKED = "picked";

function mount(root: HTMLElement): void {
  const cells = Array.from(root.querySelectorAll<HTMLAnchorElement>("[data-cell]"));
  const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-for]"));
  const empty = root.querySelector<HTMLElement>("[data-empty]");

  const pick = (cell: HTMLAnchorElement): void => {
    cells.forEach((item) => {
      item.classList.toggle(PICKED, item === cell);
    });
    panels.forEach((panel) => {
      panel.toggleAttribute("hidden", panel.dataset.for !== cell.dataset.cell);
    });
    empty?.toggleAttribute("hidden", true);
    panels.find((panel) => !panel.hidden)?.scrollIntoView({ block: "nearest" });
  };

  root.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const cell = target?.closest<HTMLAnchorElement>("[data-cell]");
    const modified = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
    if (!cell || modified || cell.classList.contains(PICKED)) return;
    event.preventDefault();
    pick(cell);
  });
}

document.querySelectorAll<HTMLElement>("[data-coverage]").forEach(mount);
