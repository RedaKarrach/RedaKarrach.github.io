import type { JSX } from "react";
import { SkipLink } from "@/components/v2/SkipLink";
import { Contact } from "@/components/v2/Contact";
import { Coverage } from "@/components/v2/Coverage";
import { Hero } from "@/components/v2/Hero";
import { Labs } from "@/components/v2/Labs";
import { Marquee } from "@/components/v2/Marquee";
import { Nav } from "@/components/v2/Nav";
import { Path } from "@/components/v2/Path";
import { RevealObserver } from "@/components/v2/RevealObserver";
import { Terminal } from "@/components/v2/Terminal";
import { Tools } from "@/components/v2/Tools";

/**
 * Order follows what a visitor wants first: who (Hero), a hands-on hook
 * (Terminal), the proof (Tools, Labs, Coverage), the background (Path), contact.
 */
export default function Page(): JSX.Element {
  return (
    <>
      <SkipLink />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Marquee />
        <Terminal />
        <Tools />
        <Labs />
        <Coverage />
        <Path />
        <Contact />
      </main>
      <RevealObserver />
    </>
  );
}
