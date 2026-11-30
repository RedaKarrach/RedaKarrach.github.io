"use client";

import { useEffect, type JSX } from "react";
import { identity } from "@/content/identity";
import { bootCopy } from "@/content/site";
import {
  BOOT_CLASS,
  BOOT_DONE_EVENT,
  BOOT_OUT_CLASS,
  BOOT_REPLAY_EVENT,
  isBooting,
} from "@/lib/boot";
import { Prompt, TermWindow } from "./TermWindow";

/** Length of the typed sequence. The CSS delays in globals.css fit inside it. */
const RUN_MS = 2350;
/** Length of the lift that uncovers the hero. Total stays under three seconds. */
const LIFT_MS = 450;
const SKIP_EVENTS = ["keydown", "pointerdown", "wheel", "touchmove"] as const;

/** Milliseconds since the overlay was first painted, which is when its CSS started. */
const sincePaint = (): number => {
  const [paint] = performance.getEntriesByName("first-contentful-paint");
  return performance.now() - (paint?.startTime ?? 0);
};

/**
 * Terminal boot sequence shown over the page on the first visit of a session.
 * The markup is always rendered and stays `display: none` unless <html> carries
 * the `booting` class, so the typing itself is pure CSS and starts before
 * hydration. This component only ends it: on time, or at the first key, click,
 * scroll or touch.
 */
export function Boot(): JSX.Element {
  useEffect(() => {
    const root = document.documentElement;
    let runTimer = 0;
    let liftTimer = 0;

    const finish = (): void => {
      window.clearTimeout(runTimer);
      SKIP_EVENTS.forEach((name) => window.removeEventListener(name, finish));
      if (root.classList.contains(BOOT_OUT_CLASS)) return;
      root.classList.add(BOOT_OUT_CLASS);
      window.dispatchEvent(new Event(BOOT_DONE_EVENT));
      liftTimer = window.setTimeout(
        () => root.classList.remove(BOOT_CLASS, BOOT_OUT_CLASS),
        LIFT_MS,
      );
    };

    const start = (elapsed: number): void => {
      SKIP_EVENTS.forEach((name) => window.addEventListener(name, finish, { passive: true }));
      runTimer = window.setTimeout(finish, Math.max(0, RUN_MS - elapsed));
    };

    const replay = (): void => {
      if (isBooting()) return;
      root.classList.add(BOOT_CLASS);
      start(0);
    };

    if (isBooting()) start(sincePaint());
    window.addEventListener(BOOT_REPLAY_EVENT, replay);
    return () => {
      window.clearTimeout(runTimer);
      window.clearTimeout(liftTimer);
      SKIP_EVENTS.forEach((name) => window.removeEventListener(name, finish));
      window.removeEventListener(BOOT_REPLAY_EVENT, replay);
    };
  }, []);

  return (
    <div className="boot" aria-hidden="true">
      <div className="w-full max-w-[34rem]">
        <TermWindow path="~">
          <div className="cond p-5 font-mono text-[13px] leading-7 md:p-6 md:text-sm">
            <p className="boot-row boot-r1">
              <Prompt />
              <span className="boot-type boot-t1 text-ivory">whoami</span>
            </p>
            <p className="boot-row boot-o1 text-gold font-bold">{identity.name}</p>
            <p className="boot-row boot-r2">
              <Prompt />
              <span className="boot-type boot-t2 text-ivory">scan --focus</span>
            </p>
            <p className="text-ivory whitespace-pre">
              <span className="boot-row boot-w1">detection</span>
              <span className="boot-row boot-w2">{"   cloud"}</span>
              <span className="boot-row boot-w3">{"   pentest"}</span>
            </p>
            <p className="boot-row boot-r3">
              <Prompt />
              <span className="boot-type boot-t3 text-ivory">connect casablanca</span>
            </p>
            <p className="boot-row boot-o3 text-soft">
              33.57°N 7.59°W <span className="text-gold font-bold">session open</span>
            </p>
          </div>
          <div className="boot-bar bg-gold h-px" />
        </TermWindow>
        <p className="boot-row boot-r1 text-soft mt-4 text-sm">
          <span className="only-fr">
            <span className="on-fine">{bootCopy.skip.fr}</span>
            <span className="on-touch">{bootCopy.tap.fr}</span>
          </span>
          <span className="only-en">
            <span className="on-fine">{bootCopy.skip.en}</span>
            <span className="on-touch">{bootCopy.tap.en}</span>
          </span>
        </p>
      </div>
    </div>
  );
}
