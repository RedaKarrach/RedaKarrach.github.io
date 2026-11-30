import type { JSX } from "react";
import { SkipLink } from "@/components/v2/SkipLink";
import { Ambient } from "@/components/v2/Ambient";
import { Boot } from "@/components/v2/Boot";
import { Contact } from "@/components/v2/Contact";
import { Facts } from "@/components/v2/Facts";
import { Hero } from "@/components/v2/Hero";
import { Labs } from "@/components/v2/Labs";
import { LightboxProvider } from "@/components/v2/Lightbox";
import { Nav } from "@/components/v2/Nav";
import { Path } from "@/components/v2/Path";
import { RevealObserver } from "@/components/v2/RevealObserver";
import { Terminal } from "@/components/v2/Terminal";
import { Tools } from "@/components/v2/Tools";

/**
 * One terminal window frames the page: it boots the site (Boot), steps aside
 * for the Hero and its portrait, shows each tool's real recordings and reports
 * (Tools), and is handed to the visitor (Terminal) before Contact. Labs holds
 * the lab screenshots and the ATT&CK coverage matrix.
 */
export default function Page(): JSX.Element {
  return (
    <>
      <SkipLink />
      <Ambient />
      <Boot />
      <Nav />
      <LightboxProvider>
        <main id="main" tabIndex={-1} className="relative z-[1] overflow-x-clip">
          <Hero />
          <Facts />
          <Tools />
          <Labs />
          <Path />
          <Terminal />
          <Contact />
        </main>
      </LightboxProvider>
      <RevealObserver />
    </>
  );
}
