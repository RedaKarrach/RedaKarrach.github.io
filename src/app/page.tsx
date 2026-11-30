import type { JSX } from "react";
import { SkipLink } from "@/components/v2/SkipLink";
import { Boot } from "@/components/v2/Boot";
import { Contact } from "@/components/v2/Contact";
import { Hero } from "@/components/v2/Hero";
import { Labs } from "@/components/v2/Labs";
import { Nav } from "@/components/v2/Nav";
import { Path } from "@/components/v2/Path";
import { RevealObserver } from "@/components/v2/RevealObserver";
import { Terminal } from "@/components/v2/Terminal";
import { Tools } from "@/components/v2/Tools";

/**
 * One terminal carries the page: it boots the site (Boot), steps aside for the
 * Hero, pins beside the Tools to run them, and is handed to the visitor
 * (Terminal) before Contact. Labs holds the ATT&CK coverage matrix.
 */
export default function Page(): JSX.Element {
  return (
    <>
      <SkipLink />
      <Boot />
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Tools />
        <Labs />
        <Path />
        <Terminal />
        <Contact />
      </main>
      <RevealObserver />
    </>
  );
}
