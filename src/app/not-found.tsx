import type { JSX } from "react";
import Link from "next/link";

/** Custom 404 without inline styles, so the strict style-src policy holds on every page. */
export default function NotFound(): JSX.Element {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-5 py-20">
      <p className="text-gold text-sm">
        reda@casa:~$ <span className="text-ivory">cd /page</span>
      </p>
      <p className="text-rose mt-2 text-sm">bash: cd: /page: No such file or directory</p>
      <h1 className="wide mt-8 text-5xl font-extrabold tracking-[-0.04em]">404</h1>
      <p className="text-soft mt-3">Cette page n&apos;existe pas · This page does not exist.</p>
      <Link
        href="/"
        className="bg-ivory text-ink hover:bg-gold mt-8 w-fit rounded-full px-6 py-3 text-sm font-bold"
      >
        cd ~
      </Link>
    </main>
  );
}
