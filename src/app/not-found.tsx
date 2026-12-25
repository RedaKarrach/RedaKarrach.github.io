import Link from "next/link";
import type { JSX } from "react";

/** Custom 404 without inline styles, so the strict style-src policy holds on every page. */
export default function NotFound(): JSX.Element {
  return (
    <main className="wrap pp" id="main">
      <h1 className="pp-title">404</h1>
      <p className="pp-line">
        <span lang="fr">Cette page n&apos;existe pas.</span>{" "}
        <span lang="en">This page does not exist.</span>
      </p>
      <p className="acts">
        <Link className="btn solid" href="/">
          <span lang="fr">Accueil</span>&nbsp;·&nbsp;<span lang="en">Home</span>
        </Link>
      </p>
    </main>
  );
}
