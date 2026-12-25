import {
  createReplayEngine,
  LAST_STEP,
  type ReplayEngine,
  type ReplayView,
} from "@/lib/replay-engine";

/**
 * Drives the Replay: the controls and their readout, the captures that open
 * in place, and, on phones, the folding of each step behind its sentence.
 * The list it decorates is complete without this file.
 */

type KeyState = "active" | "flagged" | "disabled";

interface Copy {
  readonly before: string;
  readonly step: string;
  readonly of: string;
  readonly play: string;
  readonly pause: string;
  readonly again: string;
  readonly key: Readonly<Record<KeyState, string>>;
}

const PHONE_QUERY = "(max-width: 759.98px)";
const FIRST_DISABLED_STEP = 4;

function keyAt(step: number): KeyState {
  if (step < 1) return "active";
  return step < FIRST_DISABLED_STEP ? "flagged" : "disabled";
}

function playLabel(copy: Copy, view: ReplayView): string {
  if (view.playing) return copy.pause;
  return view.step >= LAST_STEP ? copy.again : copy.play;
}

function whereLabel(copy: Copy, step: number): string {
  if (step < 1) return copy.before;
  return `${copy.step} ${step} ${copy.of} ${LAST_STEP}`;
}

function setFold(block: HTMLElement, folds: boolean): void {
  const say = block.querySelector<HTMLElement>(".say");
  const button = say?.querySelector<HTMLButtonElement>(".foldbtn");
  if (!say) return;
  if (folds && !button) {
    const made = document.createElement("button");
    made.className = "foldbtn";
    made.type = "button";
    made.setAttribute("aria-expanded", "false");
    made.setAttribute("aria-controls", block.dataset.fold ?? "");
    made.textContent = say.textContent;
    say.replaceChildren(made);
  }
  if (!folds && button) {
    say.textContent = button.textContent;
    block.classList.remove("unfolded");
  }
}

function toggleFold(button: HTMLElement): void {
  const block = button.closest<HTMLElement>(".blk");
  const open = block?.classList.toggle("unfolded") ?? false;
  button.setAttribute("aria-expanded", String(open));
}

function mount(root: HTMLElement): void {
  const copy = JSON.parse(root.dataset.replay ?? "{}") as Copy;
  const deck = root.querySelector<HTMLElement>(".deck");
  const playButton = root.querySelector<HTMLElement>('[data-act="play"]');
  const backButton = root.querySelector<HTMLElement>('[data-act="back"]');
  const forwardButton = root.querySelector<HTMLElement>('[data-act="forward"]');
  const readout = root.querySelector<HTMLElement>(".readout");
  const blocks = Array.from(root.querySelectorAll<HTMLElement>(".blk[data-fold]"));
  const shots = Array.from(root.querySelectorAll<HTMLElement>(".shot"));
  const phone = window.matchMedia(PHONE_QUERY);
  const state: { view: ReplayView; cameFrom: HTMLElement | null } = {
    view: { step: LAST_STEP, playing: false },
    cameFrom: null,
  };

  const show = (view: ReplayView): void => {
    state.view = view;
    if (playButton) playButton.textContent = playLabel(copy, view);
    backButton?.setAttribute("aria-disabled", String(view.step <= 0));
    forwardButton?.setAttribute("aria-disabled", String(view.step >= LAST_STEP));
    const text = `${whereLabel(copy, view.step)} · ${copy.key[keyAt(view.step)]}`;
    if (readout && readout.textContent !== text) readout.textContent = text;
  };

  const engine: ReplayEngine = createReplayEngine(root, show);
  const acts: Readonly<Record<string, () => void>> = {
    play: engine.play,
    back: engine.back,
    forward: engine.forward,
  };

  const onFolds = (): void => {
    blocks.forEach((block) => {
      setFold(block, phone.matches);
    });
  };

  const closeShot = (): void => {
    shots.forEach((shot) => {
      shot.classList.remove("open");
    });
    state.cameFrom?.focus();
  };

  const openShot = (link: HTMLElement): void => {
    const figure = root.querySelector<HTMLElement>(`#shot-${link.dataset.shot}`);
    if (!figure) return;
    engine.stop();
    state.cameFrom = link;
    shots.forEach((shot) => {
      shot.classList.toggle("open", shot === figure);
    });
    figure.scrollIntoView({ block: "nearest" });
    figure.focus({ preventScroll: true });
  };

  deck?.addEventListener("keydown", (event) => {
    const targets: Readonly<Record<string, number>> = {
      ArrowRight: state.view.step + 1,
      ArrowLeft: state.view.step - 1,
      Home: 0,
      End: LAST_STEP,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    engine.go(target);
  });

  root.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const act = target?.closest<HTMLElement>("[data-act]");
    const fold = target?.closest<HTMLElement>(".foldbtn");
    const link = target?.closest<HTMLElement>("[data-shot]");
    const close = target?.closest<HTMLElement>("[data-close]");
    if (act) acts[act.dataset.act ?? ""]?.();
    if (fold) toggleFold(fold);
    if (link) {
      event.preventDefault();
      openShot(link);
    }
    if (close) {
      event.preventDefault();
      closeShot();
    }
  });

  root.addEventListener("keydown", (event) => {
    const inShot = event.target instanceof Element && event.target.closest(".shot");
    if (event.key !== "Escape" || !inShot) return;
    event.preventDefault();
    closeShot();
  });

  phone.addEventListener("change", onFolds);
  onFolds();
  root.dataset.live = "";
}

document.querySelectorAll<HTMLElement>("[data-replay]").forEach(mount);
