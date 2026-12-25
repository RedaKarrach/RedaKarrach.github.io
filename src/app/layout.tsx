import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { identity } from "@/content/identity";
import { fr } from "@/content/i18n/fr";
import { AppProvider } from "@/lib/providers";
import "./globals.css";

const martian = localFont({
  src: [{ path: "../fonts/martian-mono-latin-var.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-martian",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 112.5%" }],
});

const bricolage = localFont({
  src: [
    { path: "../fonts/bricolage-grotesque-latin-var.woff2", weight: "200 800", style: "normal" },
  ],
  variable: "--font-bricolage",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(identity.siteUrl),
  title: fr.meta.title,
  description: fr.meta.description,
  applicationName: "Mohamed Reda Karrach",
  authors: [{ name: identity.name, url: identity.github }],
  keywords: [
    "cybersécurité",
    "cybersecurity",
    "pentest",
    "cloud security",
    "detection engineering",
    "Sigma",
    "AWS",
    "Wazuh",
    "TheHive",
    "MITRE ATT&CK",
    "Casablanca",
    "stage PFE",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    locale: "fr_MA",
    alternateLocale: ["en_GB"],
    url: identity.siteUrl,
    siteName: identity.name,
    title: fr.meta.title,
    description: fr.meta.description,
    firstName: "Mohamed Reda",
    lastName: "Karrach",
    username: identity.githubHandle,
  },
  twitter: {
    card: "summary_large_image",
    title: fr.meta.title,
    description: fr.meta.description,
  },
  robots: { index: true, follow: true },
  other: { "color-scheme": "dark" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#06080c" },
    { media: "(prefers-color-scheme: light)", color: "#06080c" },
  ],
  width: "device-width",
  initialScale: 1,
};

/**
 * Runs before the first paint: marks JavaScript as available (the stylesheet
 * then lays the Replay out as a map) and applies the language, from ?lang= or
 * from the last choice. Its SHA-256 hash goes into the Content-Security-Policy
 * that scripts/postbuild.mjs writes.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add("js");try{var q=new URLSearchParams(location.search).get("lang");var ok=function(v){return v==="en"||v==="fr"};var l=ok(q)?q:null;try{if(l){localStorage.setItem("rk-lang",l)}else{l=localStorage.getItem("rk-lang")}}catch(e){}if(ok(l)){d.lang=l}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${martian.variable} ${bricolage.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
