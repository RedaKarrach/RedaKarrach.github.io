/**
 * Enlarges a capture in a native dialog. Each capture is a link to its
 * full-size file, so without this file, or with a modified click, the link
 * simply opens the image.
 */

export {};

const dialog = document.querySelector<HTMLDialogElement>("[data-lightbox]");
const picture = dialog?.querySelector<HTMLImageElement>("[data-lightbox-image]");
const title = dialog?.querySelector<HTMLElement>("[data-lightbox-title]");
const state: { opener: HTMLElement | null } = { opener: null };

function show(link: HTMLAnchorElement): void {
  if (!dialog || !picture || !title) return;
  const label = link.dataset.zoom ?? "";
  picture.src = link.href;
  picture.alt = label;
  picture.width = Number(link.dataset.width);
  picture.height = Number(link.dataset.height);
  title.textContent = label;
  dialog.setAttribute("aria-label", label);
  state.opener = link;
  dialog.showModal();
}

if (dialog) {
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const link = target?.closest<HTMLAnchorElement>("a[data-zoom]");
    const modified = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
    if (!link || modified) return;
    event.preventDefault();
    show(link);
  });

  // Safari does not focus a link on click, so the way back is set by hand.
  dialog.addEventListener("close", () => {
    state.opener?.focus();
  });

  dialog.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target === dialog || target?.closest("[data-lightbox-close]")) dialog.close();
  });
}
