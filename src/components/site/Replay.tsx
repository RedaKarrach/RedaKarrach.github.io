"use client";

import { useEffect, useRef, useState, type JSX, type KeyboardEvent, type MouseEvent } from "react";
import { marks } from "@/content/brands";
import {
  MASKED_KEY,
  replayCopy,
  replaySteps,
  type KeyState,
  type ReplayStep,
} from "@/content/replay";
import type { L } from "@/content/types";
import { picture } from "@/lib/evidence";
import { useMediaQuery } from "@/lib/hooks";
import { useApp } from "@/lib/providers";
import {
  createReplayEngine,
  LAST_STEP,
  type ReplayEngine,
  type ReplayView,
} from "@/lib/replay-engine";
import { Mark } from "./Mark";

const FIRST_DISABLED_STEP = 4;
const KEY_PREFIX_LENGTH = 4;
const PHONE_QUERY = "(max-width: 759.98px)";
const KEY_CLASS: Readonly<Record<KeyState, string>> = { active: "", flagged: "f", disabled: "x" };

function keyAt(step: number): KeyState {
  if (step < 1) return "active";
  return step < FIRST_DISABLED_STEP ? "flagged" : "disabled";
}

/** The account drawn as a map. Decoration only: everything it shows is in the list. */
function ReplayMap({ tl }: { readonly tl: (l: L) => string }): JSX.Element {
  const copy = replayCopy.map;
  return (
    <div className="map" aria-hidden="true">
      <div className="board">
        <div className="acct" />
        <i className="edge" data-a="K" data-b="STS" data-s="1" data-w="0,.45" />
        <i className="edge in" data-a="STS" data-b="S3" data-s="2" data-w="0,.3" />
        <i className="edge in" data-a="STS" data-b="IAM" data-s="2" data-w=".1,.4" />
        <i className="edge in" data-a="STS" data-b="EC2" data-s="2" data-w=".2,.5" />
        <i className="edge in" data-a="IAM" data-b="POL" data-s="3" data-w="0,.45" />
        <i className="edge" data-a="K" data-b="STS" data-off="12" data-s="4" data-w="0,.45" />
        <i className="edge" data-a="K" data-b="G" data-off="-12" data-s="5" data-w="0,.4" />
        <span className="bar" data-s="4" data-w=".58,.8" />
        <i className="pt at-g" data-node="G" />
        <div className="tile k at-k" data-node="K">
          <b />
        </div>
        <div className="tile at-sts" data-node="STS">
          <b data-s="1" data-w=".35,.5" />
        </div>
        <div className="tile at-s3" data-node="S3">
          <b data-s="2" data-w=".25,.4" />
        </div>
        <div className="tile at-iam" data-node="IAM">
          <b data-s="2" data-w=".35,.5" />
        </div>
        <div className="tile at-ec2" data-node="EC2">
          <b data-s="2" data-w=".45,.6" />
        </div>
        <div className="tile at-pol" data-node="POL">
          <b data-s="3" data-w=".35,.5" />
        </div>
        <Mark id="kali" className="ico kali at-k" />
        <Mark id="aws-sts" className="ico at-sts" />
        <Mark id="aws-s3" className="ico at-s3" />
        <Mark id="aws-iam" className="ico at-iam" />
        <Mark id="aws-ec2" className="ico at-ec2" />
        <Mark id="aws-iam-permissions" className="ico at-pol" />
        <p className="lab acc at-acc">
          <strong>{tl(copy.account)}</strong>
        </p>
        <p className="lab at-k">
          <strong>{tl(replayCopy.intruder)}</strong>
          <code>
            {MASKED_KEY.slice(0, KEY_PREFIX_LENGTH)}
            <span>{MASKED_KEY.slice(KEY_PREFIX_LENGTH)}</span>
          </code>
          <span className="kws">
            <span className="kw a">{tl(replayCopy.states.active)}</span>
            <span className="kw f">{tl(replayCopy.states.flagged)}</span>
            <span className="kw x">{tl(replayCopy.states.disabled)}</span>
          </span>
        </p>
        <p className="lab at-sts">
          <strong>STS</strong>
          <span>{tl(copy.sts)}</span>
        </p>
        <p className="lab side up at-s3">
          <strong>S3</strong>
          <span>{tl(copy.s3)}</span>
        </p>
        <p className="lab at-iam">
          <strong>IAM</strong>
          <span>{tl(copy.iam)}</span>
        </p>
        <p className="lab side at-ec2">
          <strong>EC2</strong>
          <span>{tl(copy.ec2)}</span>
        </p>
        <p className="lab at-pol">
          <strong>{tl(copy.polTitle)}</strong>
          <span>{tl(copy.pol)}</span>
        </p>
        <span className="flag at-sts" data-s="1" data-w=".58,.78">
          {tl(copy.alert)}
        </span>
        <span className="flag at-iam" data-s="2" data-w=".62,.82">
          {tl(copy.alert)}
        </span>
        <span className="flag crit at-pol" data-s="3" data-w=".58,.78">
          {tl(copy.crit)}
        </span>
        <span className="flag act gt at-g" data-s="4" data-w=".62,.82">
          {tl(copy.disabled)}
        </span>
        <span className="flag no at-g" data-s="5" data-w=".38,.52">
          {tl(copy.refused)}
        </span>
      </div>
    </div>
  );
}

interface SayProps {
  readonly text: string;
  /** On phones the sentence is a button that shows or hides the fields under it. */
  readonly folds: boolean;
  readonly open: boolean;
  readonly controls: string;
  readonly onToggle: () => void;
}

function Say({ text, folds, open, controls, onToggle }: SayProps): JSX.Element {
  if (!folds) return <p className="say">{text}</p>;
  return (
    <p className="say">
      <button
        className="foldbtn"
        type="button"
        aria-expanded={open}
        aria-controls={controls}
        onClick={onToggle}
      >
        {text}
      </button>
    </p>
  );
}

interface StepProps {
  readonly step: ReplayStep;
  readonly number: number;
  readonly phone: boolean;
  readonly tl: (l: L) => string;
  readonly onShot: (event: MouseEvent<HTMLAnchorElement>, number: number) => void;
}

/** One step of the list: his call, the key's state, then what answered. */
function Step({ step, number, phone, tl, onShot }: StepProps): JSX.Element {
  const { intruder, defense } = step;
  const [moveOpen, setMoveOpen] = useState(false);
  const [answerOpen, setAnswerOpen] = useState(false);
  const hasOutput = Boolean(intruder.cmds?.length) || Boolean(intruder.err);
  const hasMore = hasOutput || Boolean(intruder.note);
  return (
    <li className="step" role="listitem">
      <h3 className="vh">
        {tl(replayCopy.step)} {number}
      </h3>
      <div className={moveOpen ? "blk i unfolded" : "blk i"}>
        <p className="who">
          <Mark id="kali" className="lg" />
          <span>{tl(replayCopy.intruder)}</span>
        </p>
        <p className="svc">
          {intruder.services.map((id) => (
            <Mark key={id} id={id} alt={marks[id]?.name ?? ""} />
          ))}
        </p>
        <Say
          text={tl(intruder.say)}
          folds={phone && hasMore}
          open={moveOpen}
          controls={`move-${number}`}
          onToggle={() => {
            setMoveOpen(!moveOpen);
          }}
        />
        <div className="rest" id={`move-${number}`}>
          {hasOutput && (
            <pre className="out">
              {intruder.cmds?.map((cmd) => (
                <span className="cmd" key={cmd}>
                  {cmd}
                  {"\n"}
                </span>
              ))}
              {intruder.err && <span className="err">{intruder.err}</span>}
            </pre>
          )}
          {intruder.note && <p className="fact">{tl(intruder.note)}</p>}
        </div>
      </div>
      <p className={`kst ${KEY_CLASS[step.keyState]}`}>
        <span>{tl(replayCopy.keyState)}</span>
        <b>{tl(replayCopy.states[step.keyState])}</b>
      </p>
      <div className={`blk d ${defense.kind}${answerOpen ? "unfolded" : ""}`}>
        <p className="who">
          {defense.marks.map((id) => (
            <Mark
              key={id}
              id={id}
              className={marks[id]?.wordmark ? "lg" : "lg sqm"}
              alt={marks[id]?.wordmark ? marks[id].name : ""}
            />
          ))}
          <span>
            {tl(replayCopy.defense)}
            {defense.by && ` · ${tl(defense.by)}`}
          </span>
        </p>
        <Say
          text={tl(defense.say)}
          folds={phone}
          open={answerOpen}
          controls={`answer-${number}`}
          onToggle={() => {
            setAnswerOpen(!answerOpen);
          }}
        />
        <div className="rest" id={`answer-${number}`}>
          {defense.facts.map((fact) => (
            <p className="fact" key={fact.en}>
              {tl(fact)}
            </p>
          ))}
          {defense.out && <pre className="out">{defense.out.join("\n")}</pre>}
        </div>
        <a
          className="shotlink"
          href={`#shot-${number}`}
          onClick={(event) => {
            onShot(event, number);
          }}
        >
          {tl(replayCopy.see)}
          <span className="vh">
            , {tl(replayCopy.step)} {number}
          </span>
        </a>
      </div>
    </li>
  );
}

export function Replay(): JSX.Element {
  const { tl } = useApp();
  const rootRef = useRef<HTMLElement>(null);
  const engineRef = useRef<ReplayEngine | null>(null);
  const cameFrom = useRef<HTMLAnchorElement | null>(null);
  const [view, setView] = useState<ReplayView>({ step: LAST_STEP, playing: false });
  const [openShot, setOpenShot] = useState<number | null>(null);
  const phone = useMediaQuery(PHONE_QUERY);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const engine = createReplayEngine(root, setView);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (openShot === null) return;
    const figure = document.getElementById(`shot-${openShot}`);
    figure?.scrollIntoView({ block: "nearest" });
    figure?.focus({ preventScroll: true });
  }, [openShot]);

  const onShot = (event: MouseEvent<HTMLAnchorElement>, number: number): void => {
    event.preventDefault();
    engineRef.current?.stop();
    cameFrom.current = event.currentTarget;
    setOpenShot(number);
  };

  const closeShot = (): void => {
    setOpenShot(null);
    cameFrom.current?.focus();
  };

  const onClose = (event: MouseEvent<HTMLAnchorElement>): void => {
    event.preventDefault();
    closeShot();
  };

  const onShotKeys = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    closeShot();
  };

  const onKeys = (event: KeyboardEvent<HTMLDivElement>): void => {
    const targets: Readonly<Record<string, number>> = {
      ArrowRight: view.step + 1,
      ArrowLeft: view.step - 1,
      Home: 0,
      End: LAST_STEP,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    engineRef.current?.go(target);
  };

  const playLabel = view.playing ? replayCopy.pause : replayCopy.play;
  const buttonLabel = !view.playing && view.step >= LAST_STEP ? replayCopy.again : playLabel;
  const where =
    view.step < 1
      ? tl(replayCopy.readout.before)
      : `${tl(replayCopy.step)} ${view.step} ${tl(replayCopy.readout.of)} ${LAST_STEP}`;

  return (
    <section
      className={phone ? "replay folds" : "replay"}
      id="replay"
      aria-labelledby="replay-h"
      ref={rootRef}
    >
      <div className="rhead">
        <div>
          <h2 className="cond" id="replay-h">
            {tl(replayCopy.title)}
          </h2>
          <p className="intro">{tl(replayCopy.intro)}</p>
        </div>
        <div className="deck" role="group" aria-label={tl(replayCopy.controls)} onKeyDown={onKeys}>
          <button
            className="btn solid play"
            type="button"
            onClick={() => {
              engineRef.current?.play();
            }}
          >
            {tl(buttonLabel)}
          </button>
          <button
            className="btn sq"
            type="button"
            aria-label={tl(replayCopy.prev)}
            aria-disabled={view.step <= 0}
            onClick={() => {
              engineRef.current?.back();
            }}
          >
            ←
          </button>
          <button
            className="btn sq"
            type="button"
            aria-label={tl(replayCopy.next)}
            aria-disabled={view.step >= LAST_STEP}
            onClick={() => {
              engineRef.current?.forward();
            }}
          >
            →
          </button>
          <p className="readout" aria-live="polite">
            {where} · {tl(replayCopy.readout.key[keyAt(view.step)])}
          </p>
        </div>
      </div>

      <div className="console">
        <ReplayMap tl={tl} />
        <p className="feed-h" aria-hidden="true">
          <Mark id="wazuh" className="lg" />
          <Mark id="aws-eventbridge" className="lg sq" />
          <Mark id="aws-lambda" className="lg sq" />
          <b>{tl(replayCopy.feed)}</b> <span>{tl(replayCopy.feedMine)}</span>
        </p>
        <ol className="steps" role="list">
          {replaySteps.map((step, index) => (
            <Step
              key={step.answer.en}
              step={step}
              number={index + 1}
              phone={phone}
              tl={tl}
              onShot={onShot}
            />
          ))}
        </ol>
      </div>

      {replaySteps.map((step, index) => {
        const number = index + 1;
        const pic = step.shot.file ? picture(step.shot.file) : undefined;
        return (
          <figure
            className={openShot === number ? "shot open" : "shot"}
            id={`shot-${number}`}
            key={step.answer.en}
            tabIndex={-1}
            onKeyDown={onShotKeys}
          >
            {pic ? (
              <img
                src={pic.src}
                width={pic.w}
                height={pic.h}
                alt={tl(step.shot.alt)}
                loading="lazy"
              />
            ) : (
              <div className="frame">
                <p>
                  <b>{tl(replayCopy.missing)}</b>
                  <span>{tl(step.shot.alt)}</span>
                </p>
              </div>
            )}
            <figcaption>
              <span className="cap">{tl(step.shot.caption)}</span>
              <a className="more" href="#replay" onClick={onClose}>
                {tl(replayCopy.close)}
              </a>
            </figcaption>
          </figure>
        );
      })}

      <p className="note">{tl(replayCopy.note)}</p>
    </section>
  );
}
