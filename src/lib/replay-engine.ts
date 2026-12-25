/**
 * The Replay's motion. One number, `p`, runs from 0 (before the first call) to
 * 5 (the whole incident). Every drawn piece of the map has a window inside one
 * step (`data-s`, `data-w`), and is drawn by a CSS variable this file sets.
 * Only transform and opacity ever change, scrolling is never touched, and when
 * motion is not wanted the map simply rests complete.
 *
 * The ordered list in the markup is the content; this file only decorates it.
 */

export interface ReplayView {
  /** The step the readout names, 0 to 5. */
  readonly step: number;
  readonly playing: boolean;
}

export interface ReplayEngine {
  readonly play: () => void;
  readonly go: (step: number) => void;
  readonly back: () => void;
  readonly forward: () => void;
  readonly stop: () => void;
  readonly destroy: () => void;
}

export const LAST_STEP = 5;

const SPATIAL_QUERY = "(min-width: 1280px) and (prefers-reduced-motion: no-preference)";
const PHONE_QUERY = "(max-width: 759.98px)";

const ARRIVE_DELAY_MS = 500;
const ARRIVE_MS = 4200;
const LEG_MS = 1700;
const REST_MS = 1100;
const REWIND_MS = 500;
const REWIND_REST_MS = 350;
const SETTLE_MS = 250;
const MS_PER_STEP = 1000;
const LONGEST_MOVE_MS = 1800;

/** Inside a step, the defense answers after his move is drawn. */
const ANSWER_AT = 0.6;
const ANSWER_SPAN = 0.2;
const CURRENT_FADE = 0.15;
const LINK_READY_AT = 0.8;
const START_SHOWS_FIRST = 0.5;
const KEY_FLAGGED_AT = 0.6;
const KEY_DISABLED_AT = 3.62;
const KEY_FADE = 0.16;
const PATH_DEAD_AT = 3.7;
const PATH_DEAD_SPAN = 0.2;

const PERCENT = 100;
const DECIMALS = 3;
const NEARLY = 1e-6;

interface Timed {
  readonly el: HTMLElement;
  readonly step: number;
  readonly from: number;
  readonly to: number;
}

const clamp = (value: number, low = 0, high = 1): number => Math.min(high, Math.max(low, value));
const fixed = (value: number): string => value.toFixed(DECIMALS);

function readTimed(el: HTMLElement): Timed {
  const [from = 0, to = 1] = (el.dataset.w ?? "0,1").split(",").map(Number);
  return { el, step: Number(el.dataset.s), from, to };
}

export function createReplayEngine(
  root: HTMLElement,
  onView: (view: ReplayView) => void,
): ReplayEngine {
  const board = root.querySelector<HTMLElement>(".board");
  const steps = Array.from(root.querySelectorAll<HTMLElement>(".step"));
  const timed = Array.from(root.querySelectorAll<HTMLElement>(".board [data-s]")).map(readTimed);
  const edges = Array.from(root.querySelectorAll<HTMLElement>(".edge"));
  const spatialQuery = window.matchMedia(SPATIAL_QUERY);
  const phoneQuery = window.matchMedia(PHONE_QUERY);

  let p = LAST_STEP;
  let raf = 0;
  let timer = 0;
  let playing = false;
  let spatial = spatialQuery.matches;
  let shown = "";

  const nodeAt = (name: string | undefined): readonly [number, number] => {
    const el = board?.querySelector<HTMLElement>(`[data-node="${name}"]`);
    if (!el) return [0, 0];
    const style = window.getComputedStyle(el);
    return [
      Number.parseFloat(style.getPropertyValue("--x")),
      Number.parseFloat(style.getPropertyValue("--y")),
    ];
  };

  /** His path is laid out from the places' positions, in the board's own flat coordinates. */
  const layout = (): void => {
    if (!board) return;
    const width = board.clientWidth;
    const height = board.clientHeight;
    const vertical = phoneQuery.matches;
    edges.forEach((edge) => {
      const a = nodeAt(edge.dataset.a);
      const b = nodeAt(edge.dataset.b);
      const offset = Number(edge.dataset.off ?? 0);
      const dx = vertical ? offset : 0;
      const dy = vertical ? 0 : offset;
      const x1 = (a[0] / PERCENT) * width + dx;
      const y1 = (a[1] / PERCENT) * height + dy;
      const x2 = (b[0] / PERCENT) * width + dx;
      const y2 = (b[1] / PERCENT) * height + dy;
      edge.style.setProperty("left", `${x1}px`);
      edge.style.setProperty("top", `${y1}px`);
      edge.style.setProperty("width", `${Math.hypot(x2 - x1, y2 - y1)}px`);
      edge.style.setProperty("--ang", `${Math.atan2(y2 - y1, x2 - x1)}rad`);
    });
  };

  const render = (): void => {
    steps.forEach((step, index) => {
      const local = spatial ? p - index : 1;
      const current = spatial
        ? clamp(local / CURRENT_FADE) * (1 - clamp((local - 1) / CURRENT_FADE))
        : 1;
      step.style.setProperty("--od", fixed(clamp((local - ANSWER_AT) / ANSWER_SPAN)));
      step.style.setProperty("--cur", fixed(current));
      step.querySelectorAll("a").forEach((link) => {
        if (spatial && local < LINK_READY_AT) link.setAttribute("tabindex", "-1");
        else link.removeAttribute("tabindex");
      });
    });
    if (spatial && p < START_SHOWS_FIRST) steps[0]?.style.setProperty("--cur", "1");
    timed.forEach((piece) => {
      const local = clamp(p - (piece.step - 1));
      piece.el.style.setProperty(
        "--g",
        fixed(clamp((local - piece.from) / (piece.to - piece.from))),
      );
    });
    const flagged = clamp((p - KEY_FLAGGED_AT) / KEY_FADE);
    const disabled = clamp((p - KEY_DISABLED_AT) / KEY_FADE);
    board?.style.setProperty("--oa", fixed(1 - flagged));
    board?.style.setProperty("--of", fixed(flagged * (1 - disabled)));
    board?.style.setProperty("--ox", fixed(disabled));
    board?.style.setProperty("--dead", fixed(clamp((p - PATH_DEAD_AT) / PATH_DEAD_SPAN)));
  };

  const tell = (): void => {
    const step = clamp(Math.round(p), 0, LAST_STEP);
    const signature = `${step}:${playing}`;
    if (signature === shown) return;
    shown = signature;
    onView({ step, playing });
  };

  const move = (target: number, duration?: number, done?: () => void): void => {
    window.cancelAnimationFrame(raf);
    const from = p;
    if (!spatial || from === target) {
      p = target;
      render();
      tell();
      done?.();
      return;
    }
    const length =
      duration ?? Math.min(LONGEST_MOVE_MS, SETTLE_MS + Math.abs(target - from) * MS_PER_STEP);
    const started = window.performance.now();
    const tick = (now: number): void => {
      const t = clamp((now - started) / length);
      p = from + (target - from) * t;
      render();
      tell();
      if (t < 1) raf = window.requestAnimationFrame(tick);
      else done?.();
    };
    raf = window.requestAnimationFrame(tick);
  };

  const halt = (): void => {
    playing = false;
    window.clearTimeout(timer);
    window.cancelAnimationFrame(raf);
  };

  const leg = (): void => {
    if (!playing) return;
    if (p >= LAST_STEP) {
      playing = false;
      tell();
      return;
    }
    move(Math.floor(p + NEARLY) + 1, LEG_MS, () => {
      timer = window.setTimeout(leg, REST_MS);
    });
  };

  const play = (): void => {
    if (playing) {
      halt();
      move(Math.round(p), SETTLE_MS);
      return;
    }
    playing = true;
    tell();
    if (Math.round(p) >= LAST_STEP) {
      move(0, REWIND_MS, () => {
        timer = window.setTimeout(leg, REWIND_REST_MS);
      });
      return;
    }
    leg();
  };

  const go = (step: number): void => {
    halt();
    move(clamp(step, 0, LAST_STEP));
  };

  const stop = (): void => {
    halt();
    move(Math.round(p), SETTLE_MS);
  };

  const onMode = (): void => {
    const next = spatialQuery.matches;
    if (next !== spatial) {
      halt();
      spatial = next;
      p = LAST_STEP;
    }
    layout();
    render();
    tell();
  };

  spatialQuery.addEventListener("change", onMode);
  phoneQuery.addEventListener("change", onMode);
  window.addEventListener("resize", onMode);
  // The board also changes size without the window doing so, when fonts or the feed settle.
  const watcher = new ResizeObserver(layout);
  // Observing also lays the path out a first time, once the page has its sizes.
  if (board) watcher.observe(board);

  p = spatial ? 0 : LAST_STEP;
  render();
  tell();
  // Once, on arrival: the whole path is drawn in one go, then it rests complete.
  if (spatial) {
    timer = window.setTimeout(() => {
      move(LAST_STEP, ARRIVE_MS);
    }, ARRIVE_DELAY_MS);
  }

  return {
    play,
    go,
    back: () => {
      go(Math.ceil(p - NEARLY) - 1);
    },
    forward: () => {
      go(Math.floor(p + NEARLY) + 1);
    },
    stop,
    destroy: () => {
      halt();
      spatialQuery.removeEventListener("change", onMode);
      phoneQuery.removeEventListener("change", onMode);
      window.removeEventListener("resize", onMode);
      watcher.disconnect();
    },
  };
}
