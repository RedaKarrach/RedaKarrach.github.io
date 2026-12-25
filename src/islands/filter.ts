/**
 * The project index filter. A button shows the rows of one domain and hides
 * the others; nothing is fetched and nothing moves. Without this file the
 * buttons are not shown and every row is.
 */

export {};

const ALL = "all";

function mount(root: HTMLElement): void {
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-shelf]"));
  const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-domains]"));
  const status = root.querySelector<HTMLElement>("[data-count]");

  const show = (shelf: string): void => {
    const visible = rows.filter((row) => {
      const domains = (row.dataset.domains ?? "").split(" ");
      const keep = shelf === ALL || domains.includes(shelf);
      row.toggleAttribute("hidden", !keep);
      return keep;
    });
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.shelf === shelf));
    });
    if (status) status.textContent = `${visible.length} ${status.dataset.count ?? ""}`;
  };

  root.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const button = target?.closest<HTMLElement>("[data-shelf]");
    if (button) show(button.dataset.shelf ?? ALL);
  });

  const showTargetRow = (): void => {
    const id = window.location.hash.slice(1);
    const row = rows.find((item) => item.id === id);
    if (row?.hidden) show(ALL);
  };
  window.addEventListener("hashchange", showTargetRow);
}

document.querySelectorAll<HTMLElement>("[data-index]").forEach(mount);
