import type { Certification, L, PathEntry } from "./types";

/** Where he is going, then where he comes from, most recent first. */
export const path: readonly PathEntry[] = [
  {
    period: "2027",
    title: {
      fr: "Stagiaire Cloud SecOps, projet de fin d'études (à venir)",
      en: "Cloud SecOps intern, final-year project (incoming)",
    },
    org: { fr: "Chari, à partir du 1er février 2027", en: "Chari, from 1 February 2027" },
    place: "Casablanca",
  },
  {
    period: "2025",
    title: {
      fr: "Stagiaire sécurité applicative (pentest web)",
      en: "Application security intern (web pentest)",
    },
    org: { fr: "Circet", en: "Circet" },
    place: "Casablanca",
    bullets: [
      {
        fr: "Tests d'intrusion d'une API Django REST contre l'OWASP Top 10 avec Burp Suite (manuel) et SQLMap (automatisé) ; SQLi, XSS et Broken Access Control identifiés et exploités.",
        en: "Penetration testing of a Django REST API against the OWASP Top 10 with Burp Suite (manual) and SQLMap (automated); SQLi, XSS and Broken Access Control identified and exploited.",
      },
      {
        fr: "Correctifs déployés : requêtes paramétrées, contrôle d'accès RBAC, Content Security Policy.",
        en: "Fixes deployed: parameterised queries, RBAC access control, Content Security Policy.",
      },
      {
        fr: "Rapports techniques avec scoring CVSS et recommandations ; veille CVE sur les composants Django.",
        en: "Technical reports with CVSS scoring and recommendations; CVE monitoring of Django components.",
      },
    ],
  },
  {
    period: "2022 – 2027",
    title: {
      fr: "Diplôme d'ingénieur, Cybersécurité et Infrastructure Réseau",
      en: "Engineering degree, Cybersecurity and Network Infrastructure",
    },
    org: {
      fr: "EMSI (École Marocaine des Sciences de l'Ingénieur), actuellement en 5e année",
      en: "EMSI (École Marocaine des Sciences de l'Ingénieur), currently 5th year",
    },
    place: "Casablanca",
  },
  {
    period: "2022",
    title: {
      fr: "Baccalauréat Sciences Physiques, mention Bien",
      en: "Baccalauréat Sciences Physiques, mention Bien",
    },
    org: { fr: "Azhar Erriad", en: "Azhar Erriad" },
    place: "Casablanca",
  },
];

/**
 * Listed first on the page once `verify` holds the certificate's public
 * verification link. Without that link the entry is not printed.
 */
export const certifications: readonly Certification[] = [
  {
    name: "Oracle Cloud Infrastructure 2026 Certified Security Professional",
    issuer: "Oracle",
    year: "2026",
    verify:
      "https://catalog-education.oracle.com/ords/certview/sharebadge_m?id=8D86367A9B5D8DE228E6568C5729C84EE4A912F7A26AD05D12FCCDF4EDC096AE",
  },
];

export const courses: L = {
  fr: "Coursera : Introduction to Cybersecurity (2024), OWASP Top 10 (2024), Unix/Linux Workbench (2023).",
  en: "Coursera: Introduction to Cybersecurity (2024), OWASP Top 10 (2024), Unix/Linux Workbench (2023).",
};

export const extras: readonly L[] = [
  { fr: "Bug bounty sur YesWeHack.", en: "Bug bounty on YesWeHack." },
  { fr: "TryHackMe SOC Level 1, en cours.", en: "TryHackMe SOC Level 1, in progress." },
  {
    fr: "Exercice KASBAH : une simulation de crise ransomware de trois jours, dans l'équipe SOC.",
    en: "Exercice KASBAH: a three-day ransomware crisis simulation, on the SOC team.",
  },
];

export const languages: readonly L[] = [
  { fr: "Arabe (langue maternelle)", en: "Arabic (native)" },
  { fr: "Français (B2 certifié)", en: "French (certified B2)" },
  { fr: "Anglais (professionnel)", en: "English (professional)" },
];

export const pathCopy = {
  title: { fr: "Parcours", en: "Path" },
  certs: { fr: "Certification", en: "Certification" },
  verify: { fr: "Vérifier", en: "Verify" },
  also: { fr: "Aussi", en: "Also" },
  courses: { fr: "Cours", en: "Courses" },
  langs: { fr: "Langues", en: "Languages" },
} satisfies Record<string, L>;
