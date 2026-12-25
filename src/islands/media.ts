/**
 * Screen recordings. A recording plays only while it is on screen, stops when
 * it leaves, and never starts by itself for a visitor who asked for less
 * motion. The button is the visitor's word: once they pause, it stays paused.
 */

export {};

const HALF_VISIBLE = 0.5;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

/** Recordings that must not start by themselves: paused by the visitor, or refused by the browser. */
const held = new Set<HTMLVideoElement>();

async function play(video: HTMLVideoElement): Promise<void> {
  try {
    await video.play();
  } catch {
    held.add(video);
  }
}

function mount(root: HTMLElement): HTMLVideoElement | undefined {
  const video = root.querySelector("video");
  const button = root.querySelector("button");
  if (!video || !button) return undefined;
  if (calm.matches) held.add(video);

  const label = (): void => {
    const playing = !video.paused;
    button.textContent = (playing ? button.dataset.pause : button.dataset.play) ?? "";
    button.setAttribute("aria-pressed", String(playing));
  };

  video.removeAttribute("controls");
  video.addEventListener("play", label);
  video.addEventListener("pause", label);
  button.addEventListener("click", () => {
    if (video.paused) {
      held.delete(video);
      void play(video);
      return;
    }
    held.add(video);
    video.pause();
  });
  return video;
}

const videos = Array.from(document.querySelectorAll<HTMLElement>("[data-video]")).flatMap(
  (root) => mount(root) ?? [],
);

if (videos.length > 0 && "IntersectionObserver" in window) {
  const watcher = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target;
        if (!(video instanceof HTMLVideoElement)) return;
        if (!entry.isIntersecting) video.pause();
        else if (!held.has(video)) void play(video);
      });
    },
    { threshold: HALF_VISIBLE },
  );
  videos.forEach((video) => {
    watcher.observe(video);
  });
}
