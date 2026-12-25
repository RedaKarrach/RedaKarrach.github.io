"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type JSX, type MouseEvent } from "react";
import {
  caseCopy,
  cases,
  type CaseFile,
  type CaseProof,
  type CaseShot,
  type CaseTable,
  type DiaBox,
} from "@/content/cases";
import type { L } from "@/content/types";
import { picture, type Picture } from "@/lib/evidence";
import { useApp } from "@/lib/providers";
import { Foot, LangSwitch, SkipLink } from "./Chrome";
import { Mark, ToolsRow } from "./Mark";

type Pick = (l: L) => string;

function ProofLink({
  proof,
  tl,
}: {
  readonly proof: CaseProof | undefined;
  readonly tl: Pick;
}): JSX.Element | null {
  if (!proof) return null;
  const href = proof.href ?? `#ev-${proof.shot}`;
  return <a href={href}>{tl(proof.label)}</a>;
}

/** One row per step: his move in red, its technique, what answered in blue, and the proof. */
function PathTable({ table, tl }: { readonly table: CaseTable; readonly tl: Pick }): JSX.Element {
  return (
    <>
      <h3>{tl(table.title)}</h3>
      {table.intro && <p>{tl(table.intro)}</p>}
      <table className="path">
        <thead>
          <tr>
            <th scope="col">{tl(caseCopy.step)}</th>
            <th scope="col">{tl(table.moveHead)}</th>
            <th scope="col">{tl(caseCopy.attack)}</th>
            <th scope="col">{tl(table.answerHead)}</th>
            <th scope="col">{tl(caseCopy.evidenceCol)}</th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, index) => (
            <tr key={row.move.en}>
              <td className="n">
                <span className="tl">{tl(caseCopy.step)} </span>
                {index + 1}
              </td>
              <td className="ti">
                <span className="tl">{tl(table.moveHead)}</span>
                {tl(row.move)}
              </td>
              <td>
                <span className="tl">{tl(caseCopy.attack)}</span>
                {row.techniques}
              </td>
              <td className={row.kind === "alert" ? "td al" : "td"}>
                <span className="tl">{tl(table.answerHead)}</span>
                {tl(row.answer)}
              </td>
              <td>
                <ProofLink proof={row.proof} tl={tl} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function Box({
  box,
  first,
  tl,
}: {
  readonly box: DiaBox;
  readonly first: boolean;
  readonly tl: Pick;
}): JSX.Element {
  const sides: Readonly<Record<DiaBox["side"], string>> = {
    atk: "atk",
    def: "def",
    out: "def out",
  };
  return (
    <li className={first ? `${sides[box.side]} first` : sides[box.side]}>
      {box.marks?.map((id) => (
        <Mark key={id} id={id} />
      ))}
      {tl(box.title)}
      {box.sub && <span>{tl(box.sub)}</span>}
    </li>
  );
}

/** The one diagram: attack on the left, logs in the middle, defense on the right. */
function Diagram({ file, tl }: { readonly file: CaseFile; readonly tl: Pick }): JSX.Element {
  const attack = file.dia.boxes.filter((box) => box.side === "atk");
  const defense = file.dia.boxes.filter((box) => box.side !== "atk");
  return (
    <ul className="dia" role="list">
      {attack.map((box) => (
        <Box key={box.title.en} box={box} first={false} tl={tl} />
      ))}
      <li className="logs">{tl(file.dia.logs)}</li>
      {defense.map((box, index) => (
        <Box key={box.title.en} box={box} first={index === 0} tl={tl} />
      ))}
    </ul>
  );
}

interface Zoomed {
  readonly shot: CaseShot;
  readonly pic: Picture;
}

export function CaseFilePage({ file }: { readonly file: CaseFile }): JSX.Element {
  const { tl } = useApp();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState<Zoomed | null>(null);
  const position = cases.findIndex((item) => item.slug === file.slug);
  const next = cases[(position + 1) % cases.length];

  useEffect(() => {
    if (zoomed && dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal();
  }, [zoomed]);

  const onZoom = (event: MouseEvent<HTMLAnchorElement>, shot: CaseShot, pic: Picture): void => {
    event.preventDefault();
    setZoomed({ shot, pic });
  };

  return (
    <>
      <SkipLink />
      <main id="main" tabIndex={-1} className="wrap pp">
        <div className="topbar">
          <Link className="more" href="/">
            ← {tl(caseCopy.back)}
          </Link>
          <LangSwitch />
        </div>
        <h1 className={file.long ? "pp-title long" : "pp-title"}>{file.title}</h1>
        <div className="pp-row">
          <div>
            <p className="kind">{tl(file.kind)}</p>
            <p className="pp-line">{tl(file.line)}</p>
            <ToolsRow tools={file.tools} label={tl(caseCopy.tools)} />
          </div>
          <dl className="facts">
            {file.facts.map((fact) => (
              <div className={fact.side} key={fact.k.en}>
                <dt>{tl(fact.k)}</dt>
                <dd>{tl(fact.v)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="duo">
          <div className="up">
            <h2>{tl(caseCopy.problem)}</h2>
            <p>{tl(file.problem)}</p>
          </div>
          <div className="down">
            <h2>{tl(caseCopy.built)}</h2>
            <p>{tl(file.built)}</p>
          </div>
        </div>

        <section className="psec" aria-labelledby="path-h">
          <h2 className="cond" id="path-h">
            {tl(caseCopy.path)}
          </h2>
          {file.tables.map((table) => (
            <PathTable key={table.title.en} table={table} tl={tl} />
          ))}
        </section>

        <section className="psec" aria-labelledby="how-h">
          <h2 className="cond" id="how-h">
            {tl(caseCopy.how)}
          </h2>
          <p>{tl(caseCopy.howSub)}</p>
          <Diagram file={file} tl={tl} />
        </section>

        <section className="psec" aria-labelledby="evidence-h">
          <h2 className="cond" id="evidence-h">
            {tl(caseCopy.evidence)}
          </h2>
          <p>{tl(file.shotsNote)}</p>
          <div className="gal">
            {file.shots.map((shot) => {
              const pic = shot.file ? picture(shot.file) : undefined;
              return (
                <figure
                  className={shot.wide ? "wide" : undefined}
                  id={`ev-${shot.id}`}
                  key={shot.id}
                >
                  {pic ? (
                    <a
                      className="zoom"
                      href={pic.src}
                      onClick={(event) => {
                        onZoom(event, shot, pic);
                      }}
                    >
                      <img
                        src={pic.src}
                        width={pic.w}
                        height={pic.h}
                        alt={tl(shot.alt)}
                        loading="lazy"
                      />
                      <span className="vh">. {tl(caseCopy.enlarge)}</span>
                    </a>
                  ) : (
                    <div className="frame">
                      <p>
                        <b>{tl(caseCopy.missing)}</b>
                        <span>{tl(shot.alt)}</span>
                      </p>
                    </div>
                  )}
                  <figcaption>
                    {tl(shot.caption)}
                    {shot.href && (
                      <>
                        {" "}
                        <a className="more" href={shot.href}>
                          {tl(caseCopy.live)}
                        </a>
                      </>
                    )}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        <section className="psec" aria-labelledby="results-h">
          <h2 className="cond" id="results-h">
            {tl(caseCopy.results)}
          </h2>
          <ul className="plain">
            {file.results.map((item) => (
              <li key={item.en}>{tl(item)}</li>
            ))}
          </ul>
        </section>

        <section className="psec" aria-labelledby="limits-h">
          <h2 className="cond" id="limits-h">
            {tl(caseCopy.limits)}
          </h2>
          <ul className="plain">
            {file.limits.map((item) => (
              <li key={item.en}>{tl(item)}</li>
            ))}
          </ul>
        </section>

        <section className="psec" aria-labelledby="role-h">
          <h2 className="cond" id="role-h">
            {tl(caseCopy.role)}
          </h2>
          <p>
            {file.roleMissing && <b>{tl(caseCopy.missing)}. </b>}
            {tl(file.role)}
          </p>
        </section>

        <section className="psec" aria-labelledby="links-h">
          <h2 className="cond" id="links-h">
            {tl(caseCopy.links)}
          </h2>
          <p className="linkrow">
            {file.links.map((link) => (
              <a className="more" href={link.href} key={link.href}>
                {tl(link.label)}
              </a>
            ))}
          </p>
        </section>

        <nav className="nextcase" aria-label={tl(caseCopy.next)}>
          <Link className="more" href={`/projects/${next.slug}`}>
            {tl(caseCopy.next)} : {next.title} →
          </Link>
          <Link className="more" href="/">
            {tl(caseCopy.back)}
          </Link>
        </nav>
      </main>
      <Foot />

      <dialog
        className="lightbox"
        ref={dialogRef}
        aria-label={zoomed ? tl(zoomed.shot.alt) : undefined}
        onClose={() => {
          setZoomed(null);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        {zoomed && (
          <>
            <div className="lbar">
              <p>{tl(zoomed.shot.alt)}</p>
              <button
                className="btn"
                type="button"
                onClick={() => {
                  dialogRef.current?.close();
                }}
              >
                {tl(caseCopy.close)}
              </button>
            </div>
            <div className="scroll">
              <img
                src={zoomed.pic.src}
                width={zoomed.pic.w}
                height={zoomed.pic.h}
                alt={tl(zoomed.shot.alt)}
              />
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
