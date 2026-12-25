"use client";

import Link from "next/link";
import type { JSX } from "react";
import { caseCopy, cases, type CaseFile } from "@/content/cases";
import { contactHome, identityCopy, pathHome, proofCopy, workCopy } from "@/content/home";
import { identity } from "@/content/identity";
import { certifications, path } from "@/content/path";
import { hero, sectionCopy } from "@/content/site";
import type { L } from "@/content/types";
import { picture } from "@/lib/evidence";
import { useApp } from "@/lib/providers";
import { LangSwitch } from "./Chrome";
import { ToolsRow } from "./Mark";

type Pick = (l: L) => string;

/** Who this is, what he is looking for, and the two ways to act on it. */
export function Identity(): JSX.Element {
  const { tl } = useApp();
  return (
    <header className="rail">
      <LangSwitch />
      <h1 className="name">{identity.name}</h1>
      <p className="lede">{tl(hero.line)}</p>
      <div className="me">
        <img
          className="portrait"
          src="/profile/reda-400.webp"
          srcSet="/profile/reda-200.webp 200w, /profile/reda-400.webp 400w"
          sizes="124px"
          width={400}
          height={400}
          alt={tl(hero.portraitAlt)}
        />
        <div>
          <p className="status">{tl(hero.status)}.</p>
          <p className="school">{tl(identityCopy.school)}</p>
        </div>
      </div>
      <p className="acts">
        <a className="btn solid" href={identity.cvPath}>
          {tl(hero.cv)}
        </a>
        <a className="btn" href="#contact">
          {tl(identityCopy.contact)}
        </a>
      </p>
    </header>
  );
}

/** Proof as sentences, each with the link that lets a reader check it. */
export function Proof(): JSX.Element {
  const { tl } = useApp();
  return (
    <section className="sec wrap" aria-labelledby="proof-h">
      <h2 className="cond" id="proof-h">
        {tl(proofCopy.title)}
      </h2>
      <ul className="proof">
        {proofCopy.lines.map((line) => (
          <li key={line.href}>
            {tl(line.say)}
            {line.href.startsWith("/") ? (
              <Link className="more" href={line.href}>
                {tl(line.link)}
              </Link>
            ) : (
              <a className="more" href={line.href}>
                {tl(line.link)}
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

interface CaseProps {
  readonly file: CaseFile;
  readonly tl: Pick;
}

function CaseTitle({ file }: { readonly file: CaseFile }): JSX.Element {
  return (
    <h3>
      <Link href={`/projects/${file.slug}`}>{file.title}</Link>
    </h3>
  );
}

function CaseOpen({ file, tl }: CaseProps): JSX.Element {
  return (
    <Link className="more" href={`/projects/${file.slug}`}>
      {tl(caseCopy.open)}
      <span className="vh"> {file.title}</span>
    </Link>
  );
}

function CaseCover({ file, tl }: CaseProps): JSX.Element | null {
  const pic = picture(file.cover);
  const shot = file.shots.find(
    (item) => item.file !== undefined && file.cover.startsWith(item.file),
  );
  if (!pic) return null;
  return (
    <Link className="fig" href={`/projects/${file.slug}`} tabIndex={-1} aria-hidden="true">
      <img src={pic.src} width={pic.w} height={pic.h} alt="" loading="lazy" />
      {shot && file.weight === "big" && <p className="cap">{tl(shot.caption)}</p>}
    </Link>
  );
}

function CaseFacts({ file, tl }: CaseProps): JSX.Element {
  const lanes = file.facts.filter((fact) => fact.side !== undefined);
  return (
    <dl className="facts">
      {lanes.map((fact) => (
        <div className={fact.side} key={fact.k.en}>
          <dt>{tl(fact.k)}</dt>
          <dd>{tl(fact.v)}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The heaviest case: full width, the capture beside the two lanes. */
function BigCase({ file, tl }: CaseProps): JSX.Element {
  return (
    <article className="case big">
      <div className="top">
        <CaseTitle file={file} />
        <p className="kind">{tl(file.kind)}</p>
      </div>
      <CaseCover file={file} tl={tl} />
      <div className="body">
        <CaseFacts file={file} tl={tl} />
        <ToolsRow tools={file.tools} label={tl(caseCopy.tools)} />
        <CaseOpen file={file} tl={tl} />
      </div>
    </article>
  );
}

function MidCase({ file, tl }: CaseProps): JSX.Element {
  return (
    <article className="case mid">
      <div className="body">
        <CaseTitle file={file} />
        <p className="kind">{tl(file.kind)}</p>
        <CaseFacts file={file} tl={tl} />
        <ToolsRow tools={file.tools} label={tl(caseCopy.tools)} />
        <CaseOpen file={file} tl={tl} />
      </div>
      <CaseCover file={file} tl={tl} />
    </article>
  );
}

function SmallCase({ file, tl }: CaseProps): JSX.Element {
  return (
    <article className="case small">
      <div>
        <CaseTitle file={file} />
        <p className="kind">{tl(file.kind)}</p>
      </div>
      <div className="body">
        <p>{tl(file.line)}</p>
        <ToolsRow tools={file.tools} label={tl(caseCopy.tools)} />
        <CaseOpen file={file} tl={tl} />
      </div>
      <CaseCover file={file} tl={tl} />
    </article>
  );
}

function LineCase({ file, tl }: CaseProps): JSX.Element {
  return (
    <article className="case line">
      <CaseTitle file={file} />
      <div className="body">
        <p className="kind">{tl(file.kind)}</p>
        <ToolsRow tools={file.tools} label={tl(caseCopy.tools)} />
        <CaseOpen file={file} tl={tl} />
      </div>
    </article>
  );
}

const CASE_VIEWS = { big: BigCase, mid: MidCase, small: SmallCase, line: LineCase };

/** Four selected projects, filed like cases, each a different weight. */
export function Cases(): JSX.Element {
  const { tl } = useApp();
  return (
    <section className="sec wrap cases" id="work" aria-labelledby="work-h">
      <h2 className="cond" id="work-h">
        {tl(workCopy.title)}
      </h2>
      <p className="sub">{tl(workCopy.sub)}</p>
      {cases.map((file) => {
        const View = CASE_VIEWS[file.weight];
        return <View key={file.slug} file={file} tl={tl} />;
      })}
    </section>
  );
}

export function PathSection(): JSX.Element {
  const { tl } = useApp();
  return (
    <section className="sec wrap" id="path" aria-labelledby="path-h">
      <h2 className="cond" id="path-h">
        {tl(pathHome.title)}
      </h2>
      <ol className="pathl" role="list">
        {path.map((entry) => (
          <li key={entry.title.en}>
            <p className="when">{entry.period}</p>
            <div>
              <h3>{tl(entry.title)}</h3>
              <p className="org">
                {tl(entry.org)}
                {entry.place && ` · ${entry.place}`}
              </p>
              {entry.bullets && (
                <ul>
                  {entry.bullets.map((bullet) => (
                    <li key={bullet.en}>{tl(bullet)}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="aside2">
        <div>
          <h3>{tl(pathHome.certs)}</h3>
          <ul>
            {certifications.map((cert) => (
              <li key={cert.name}>
                {cert.name} · {cert.issuer}, {cert.year}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>{tl(pathHome.langs)}</h3>
          <ul>
            {sectionCopy.path.langList.map((item) => (
              <li key={item.en}>{tl(item)}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Contact(): JSX.Element {
  const { tl } = useApp();
  return (
    <section className="sec wrap contact" id="contact" aria-labelledby="contact-h">
      <h2 className="cond" id="contact-h">
        {tl(contactHome.title)}
      </h2>
      <p className="sub">{tl(contactHome.sub)}</p>
      <a className="mail" href={`mailto:${identity.email}`}>
        {identity.email}
      </a>
      <p className="row">
        <a className="more" href={identity.phoneHref}>
          {identity.phone}
        </a>
        <a className="more" href={identity.github}>
          GitHub
        </a>
        <a className="more" href={identity.linkedin}>
          LinkedIn
        </a>
        <a className="more" href={identity.cvPath}>
          {tl(contactHome.cv)}
        </a>
        <a className="more" href={identity.siteRepo}>
          {tl(contactHome.site)}
        </a>
      </p>
    </section>
  );
}
