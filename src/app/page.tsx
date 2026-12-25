import type { JSX } from "react";
import { Foot, SkipLink } from "@/components/site/Chrome";
import { Coverage, ProjectIndex } from "@/components/site/Explore";
import { Cases, Contact, Identity, PathSection, Proof } from "@/components/site/HomeSections";
import { Replay } from "@/components/site/Replay";

/**
 * The home page, in the order of the design spec: identity, the Replay, proof,
 * four selected projects, the index of the others, coverage, path, contact.
 */
export default function Page(): JSX.Element {
  return (
    <>
      <SkipLink />
      <main id="main" tabIndex={-1}>
        <div className="first">
          <Identity />
          <Replay />
        </div>
        <Proof />
        <Cases />
        <ProjectIndex />
        <Coverage />
        <PathSection />
        <Contact />
      </main>
      <Foot />
    </>
  );
}
