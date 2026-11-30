"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type JSX,
  type MouseEvent,
  type ReactNode,
} from "react";
import { sectionCopy } from "@/content/site";
import { useApp } from "@/lib/providers";

/** An image to show large: a recording, a report capture or a screenshot. */
export interface LightboxShot {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

const LightboxContext = createContext<(shot: LightboxShot) => void>(() => {});

/** Opens an image in the page's enlarge view. */
export const useLightbox = (): ((shot: LightboxShot) => void) => useContext(LightboxContext);

/**
 * One native <dialog> for the whole page. Recordings and report captures are
 * small in the layout; this shows them at full size, scrollable when tall,
 * and wide enough to read on a phone, where the image pans sideways.
 * Escape, the close button and a click on the backdrop all close it.
 */
export function LightboxProvider({ children }: { readonly children: ReactNode }): JSX.Element {
  const { tl } = useApp();
  const [shot, setShot] = useState<LightboxShot | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (el && shot && !el.open) el.showModal();
  }, [shot]);

  const close = (): void => dialog.current?.close();
  const onBackdrop = (e: MouseEvent<HTMLDialogElement>): void => {
    if (e.target === e.currentTarget) close();
  };

  return (
    <LightboxContext.Provider value={setShot}>
      {children}
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={shot?.alt}
        onClose={() => setShot(null)}
        onClick={onBackdrop}
      >
        {shot && (
          <>
            <div className="border-line bg-coal flex items-center justify-between gap-4 border-b px-4 py-2">
              <p className="text-ivory min-w-0 truncate text-sm font-semibold">{shot.alt}</p>
              <button
                type="button"
                onClick={close}
                className="text-ivory hover:text-gold shrink-0 py-2 text-sm font-bold underline-offset-4 hover:underline"
              >
                {tl(sectionCopy.tools.close)} <span aria-hidden="true">×</span>
              </button>
            </div>
            <div className="term-scroll overflow-auto">
              {/* Served as-is: the static export has no image optimizer. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={shot.src}
                width={shot.width}
                height={shot.height}
                alt={shot.alt}
                className="mx-auto h-auto w-full min-w-[44rem] md:min-w-0"
              />
            </div>
          </>
        )}
      </dialog>
    </LightboxContext.Provider>
  );
}
