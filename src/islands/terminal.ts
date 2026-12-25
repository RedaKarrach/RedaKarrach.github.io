/**
 * The terminal: an extra way to move around the site, for visitors who ask
 * for it. It is a native dialog with one input; every command only prints
 * text or follows a link that already exists on the page.
 */

interface TerminalCopy {
  readonly title: string;
  readonly intro: string;
  readonly input: string;
  readonly close: string;
  readonly unknown: string;
  readonly help: string;
  readonly opening: string;
  readonly noSuch: string;
  readonly whoami: string;
  readonly status: string;
  readonly contact: readonly string[];
  readonly cv: string;
  readonly projects: Readonly<Record<string, string>>;
}

type Command = (argument: string) => readonly string[];

const DIALOG_ID = "terminal";
const PROMPT = "$";

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text = "",
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

function build(copy: TerminalCopy): HTMLDialogElement {
  const dialog = element("dialog", "term");
  dialog.id = DIALOG_ID;
  dialog.setAttribute("aria-label", copy.title);

  const head = element("div", "term-head");
  const title = element("p", "term-title", copy.title);
  const close = element("button", "btn sq", "×");
  close.type = "button";
  close.setAttribute("aria-label", copy.close);
  head.append(title, close);

  const log = element("div", "term-log");
  log.setAttribute("role", "log");
  log.setAttribute("aria-live", "polite");
  log.append(element("p", "term-line", copy.intro));

  const form = element("form", "term-form");
  const prompt = element("span", "term-prompt", PROMPT);
  prompt.setAttribute("aria-hidden", "true");
  const input = element("input", "term-input");
  input.type = "text";
  input.autofocus = true;
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("aria-label", copy.input);
  form.append(prompt, input);

  const print = (lines: readonly string[]): void => {
    log.append(...lines.map((line) => element("p", "term-line", line)));
    log.scrollTop = log.scrollHeight;
  };

  const go = (address: string, label: string): readonly string[] => {
    window.location.assign(address);
    return [`${copy.opening} ${label}`];
  };

  const otherLanguage = (): readonly string[] => {
    const link = document.querySelector<HTMLAnchorElement>(".lang a:not([aria-current])");
    return link ? go(link.href, link.textContent.trim()) : [copy.unknown];
  };

  const commands: Readonly<Record<string, Command>> = {
    help: () => [copy.help],
    whoami: () => [copy.whoami],
    status: () => [copy.status],
    work: () => Object.keys(copy.projects),
    open: (name) => {
      const address = copy.projects[name.toLowerCase()];
      return address === undefined ? [copy.noSuch] : go(address, name);
    },
    cv: () => go(copy.cv, "cv"),
    contact: () => copy.contact,
    lang: otherLanguage,
    clear: () => {
      log.replaceChildren();
      return [];
    },
    exit: () => {
      dialog.close();
      return [];
    },
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const typed = input.value.trim();
    input.value = "";
    if (typed === "") return;
    const [name = "", ...rest] = typed.split(" ");
    const command = commands[name.toLowerCase()];
    print([`${PROMPT} ${typed}`]);
    print(command ? command(rest.join(" ").trim()) : [`${name}: ${copy.unknown}`]);
  });

  close.addEventListener("click", () => {
    dialog.close();
  });

  dialog.append(head, log, form);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  return dialog;
}

/** Opens the terminal, building it the first time. Focus returns to `opener` when it closes. */
export function open(opener: HTMLElement): void {
  const existing = document.getElementById(DIALOG_ID);
  if (existing instanceof HTMLDialogElement) {
    if (!existing.open) existing.showModal();
    return;
  }
  const copy: TerminalCopy = JSON.parse(opener.dataset.terminal ?? "{}");
  const dialog = build(copy);
  dialog.addEventListener("close", () => {
    opener.focus();
  });
  document.body.append(dialog);
  dialog.showModal();
}
