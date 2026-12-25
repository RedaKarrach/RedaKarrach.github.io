import { techniques } from "./coverage";
import { labs, tools } from "./site";
import type { L } from "./types";

/**
 * Copy for the home page, in the order the page shows it: identity, proof,
 * selected work, the index of the other projects, coverage, path, contact.
 * Counts are taken from the data, never typed.
 */

export const identityCopy = {
  school: {
    fr: "Élève ingénieur en 5e année de cybersécurité, EMSI Casablanca.",
    en: "5th-year cybersecurity engineering student, EMSI Casablanca.",
  },
  contact: { fr: "Me contacter", en: "Contact me" },
  langLabel: { fr: "Langue", en: "Language" },
};

export interface ProofLine {
  readonly say: L;
  readonly link: L;
  readonly href: string;
}

const toolCount = tools.length;
const techniqueCount = techniques.length;

export const proofCopy = {
  title: { fr: "Ce qui est vérifiable.", en: "What you can check." },
  lines: [
    {
      say: {
        fr: "Dans SkyLoop, une clé AWS fuitée est désactivée dès son premier appel, par une réponse que j'ai construite avec EventBridge et Lambda.",
        en: "In SkyLoop, a leaked AWS key is disabled on its first call, by a response I built with EventBridge and Lambda.",
      },
      link: { fr: "Le dossier SkyLoop", en: "The SkyLoop case file" },
      href: "/projects/skyloop",
    },
    {
      say: {
        fr: `${techniqueCount} techniques ATT&CK détectées par une règle testée ou validées en lab, chacune avec sa preuve.`,
        en: `${techniqueCount} ATT&CK techniques detected by a tested rule or validated in a lab, each with its proof.`,
      },
      link: { fr: "La couverture, case par case", en: "The coverage, cell by cell" },
      href: "#coverage",
    },
    {
      say: {
        fr: `${toolCount} outils de sécurité open source sur GitHub, chacun avec un enregistrement de ce qu'il fait vraiment.`,
        en: `${toolCount} open-source security tools on GitHub, each with a recording of what it really does.`,
      },
      link: { fr: "Tous les projets", en: "All the projects" },
      href: "#index",
    },
    {
      say: {
        fr: "En stage chez Circet, j'ai testé une API Django REST contre l'OWASP Top 10, exploité SQLi, XSS et Broken Access Control, puis déployé les correctifs.",
        en: "As an intern at Circet, I tested a Django REST API against the OWASP Top 10, exploited SQLi, XSS and Broken Access Control, then deployed the fixes.",
      },
      link: { fr: "Mon parcours", en: "My path" },
      href: "#path",
    },
  ] as readonly ProofLine[],
};

export const workCopy = {
  title: { fr: "Quatre dossiers.", en: "Four case files." },
  sub: {
    fr: "Chaque projet est rangé comme un dossier d'incident : l'attaque, ce qui l'a vue, la preuve, les limites.",
    en: "Each project is filed like an incident: the attack, what saw it, the proof, the limits.",
  },
};

export type Domain = "cloud" | "ai" | "exposure";

export interface IndexEntry {
  readonly id: string;
  readonly name: string;
  readonly domain: Domain;
  readonly say: L;
  readonly stack: readonly string[];
  readonly repo?: string;
  readonly walkthrough?: string;
}

/** Which shelf each of the other projects sits on. */
const DOMAINS: Readonly<Record<string, Domain>> = {
  keyleak: "cloud",
  recontool: "cloud",
  taintline: "ai",
  mcpot: "ai",
  "soc-llm-bench": "ai",
  redbench: "ai",
  loot: "exposure",
  footprint: "exposure",
};

const ORDER: readonly string[] = [
  "keyleak",
  "taintline",
  "mcpot",
  "loot",
  "soc-llm-bench",
  "footprint",
  "redbench",
  "recontool",
];

const fromTools: readonly IndexEntry[] = tools.map((tool) => ({
  id: tool.id,
  name: tool.name,
  domain: DOMAINS[tool.id] ?? "cloud",
  say: tool.question,
  stack: tool.stack,
  repo: tool.repo,
  walkthrough: tool.walkthrough,
}));

const fromLabs: readonly IndexEntry[] = labs.map((lab) => ({
  id: lab.id,
  name: lab.title,
  domain: DOMAINS[lab.id] ?? "cloud",
  say: lab.body,
  stack: lab.stack,
  repo: lab.repo,
}));

const everything: readonly IndexEntry[] = [...fromTools, ...fromLabs];

/** The projects that have no case file of their own, in display order. */
export const indexEntries: readonly IndexEntry[] = ORDER.flatMap((id) =>
  everything.filter((entry) => entry.id === id),
);

export const indexCopy = {
  title: { fr: "Les autres projets.", en: "The other projects." },
  filter: { fr: "Montrer :", en: "Show:" },
  all: { fr: "Tout", en: "All" },
  domains: {
    cloud: { fr: "Cloud et réseau", en: "Cloud and network" },
    ai: { fr: "Sécurité de l'IA", en: "AI security" },
    exposure: { fr: "Exposition", en: "Exposure" },
  } as Readonly<Record<Domain, L>>,
  repo: { fr: "Code", en: "Code" },
  walkthrough: { fr: "Guide", en: "Walkthrough" },
  shown: { fr: "projets affichés", en: "projects shown" },
};

export const coverageHome = {
  title: { fr: "Ce que mes détections attrapent.", en: "What my detections catch." },
  sub: {
    fr: "Une case par technique ATT&CK, rangée par tactique. Chaque case vient d'une règle dans un dépôt ou d'un test documenté en lab. Volontairement étroit.",
    en: "One cell per ATT&CK technique, filed by tactic. Every cell comes from a rule in a repository or a documented lab run. Narrow on purpose.",
  },
  pick: {
    fr: "Choisissez une case pour voir la preuve.",
    en: "Pick a cell to see the proof.",
  },
  key: {
    "soc-lab": { fr: "Validé de bout en bout en lab", en: "Validated end to end in the lab" },
    detforge: { fr: "Règle Sigma testée en CI", en: "Sigma rule, tested in CI" },
    recontool: { fr: "Détection réseau en direct", en: "Live network detection" },
  } as Readonly<Record<string, L>>,
  tactics: {
    Execution: { fr: "Exécution", en: "Execution" },
    Persistence: { fr: "Persistance", en: "Persistence" },
    "Privilege Escalation": { fr: "Élévation de privilèges", en: "Privilege escalation" },
    "Defense Evasion": { fr: "Contournement des défenses", en: "Defense evasion" },
    "Credential Access": { fr: "Accès aux identifiants", en: "Credential access" },
    Discovery: { fr: "Découverte", en: "Discovery" },
    "Lateral Movement": { fr: "Mouvement latéral", en: "Lateral movement" },
    Collection: { fr: "Collecte", en: "Collection" },
    Impact: { fr: "Impact", en: "Impact" },
  } as Readonly<Record<string, L>>,
  all: { fr: "Toutes les techniques, en liste", en: "Every technique, as a list" },
};

export const pathHome = {
  title: { fr: "Parcours.", en: "Path." },
  certs: { fr: "Certifications", en: "Certifications" },
  langs: { fr: "Langues", en: "Languages" },
};

export const contactHome = {
  title: { fr: "Parlons-en.", en: "Let's talk." },
  sub: {
    fr: "Un stage, une question, une collaboration ? J'y réponds vite.",
    en: "An internship, a question, a collaboration? I reply fast.",
  },
  cv: { fr: "CV (PDF)", en: "CV (PDF)" },
  site: { fr: "Code de ce site", en: "This site's code" },
  marks: {
    fr: "Les logos appartiennent à leurs propriétaires et ne servent ici qu'à nommer les outils utilisés. KALI LINUX est une marque d'OffSec.",
    en: "Logos belong to their owners and are shown here only to name the tools used. KALI LINUX is a trademark of OffSec.",
  },
  place: { fr: "Casablanca, Maroc", en: "Casablanca, Morocco" },
};
