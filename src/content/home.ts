import { certifications } from "./path";
import type { Domain, IndexEntry, L, ProofLine } from "./types";

/**
 * The home page below the Replay: proof, selected work, and the index of
 * every other project. One sentence per project, taken from its repository.
 */

export const DOMAINS: readonly Domain[] = ["cloud", "offense", "detection", "ai"];

export const workCopy = {
  title: { fr: "Projets choisis", en: "Selected work" },
  sub: {
    fr: "Quatre projets, classés comme des dossiers : le problème, ce que j'ai construit, la preuve et les limites.",
    en: "Four projects, filed like cases: the problem, what I built, the evidence and the limits.",
  },
} satisfies Record<string, L>;

const MARKETPLACE = "https://github.com/marketplace/actions";
const GITHUB = "https://github.com/RedaKarrach";
const PAGES = "https://redakarrach.github.io";

const REPO: L = { fr: "Dépôt", en: "Repository" };
const WALKTHROUGH: L = { fr: "Guide", en: "Walkthrough" };
const DEMO: L = { fr: "Démo", en: "Live demo" };
const ACTION: L = { fr: "Marketplace", en: "Marketplace" };
const CASE: L = { fr: "Le dossier", en: "The case file" };

const same = (text: string): L => ({ fr: text, en: text });

const verified = certifications.filter((cert) => cert.verify !== undefined);

const certLines: readonly ProofLine[] = verified.map((cert) => ({
  say: {
    fr: `Certifié ${cert.name}, ${cert.year}.`,
    en: `${cert.name}, ${cert.year}.`,
  },
  links: [{ label: { fr: "Vérifier", en: "Verify" }, href: cert.verify ?? "#path" }],
}));

export const proofCopy: { readonly title: L; readonly lines: readonly ProofLine[] } = {
  title: { fr: "Ce qui se vérifie", en: "What you can check" },
  lines: [
    ...certLines,
    {
      say: {
        fr: "Quatre de mes outils sont publiés comme actions sur le GitHub Marketplace.",
        en: "Four of my tools are published as actions on the GitHub Marketplace.",
      },
      links: [
        { label: same("TrailHound"), href: `${MARKETPLACE}/trailhound-cloudtrail-investigation` },
        { label: same("detforge"), href: `${MARKETPLACE}/detforge-sigma-rule-tests` },
        { label: same("mcpot"), href: `${MARKETPLACE}/mcpot-mcp-config-audit` },
        { label: same("taintline"), href: `${MARKETPLACE}/taintline-ai-agent-trace-audit` },
      ],
    },
    {
      say: {
        fr: "RedBench, sur llama3.2:3b : les attaques réussies passent de 53,3 % (16 scénarios sur 30) sans défense à 0 % (0 sur 30) avec toutes les défenses. Un jeu de contournement de 8 cas en fait encore passer 12,5 %, et 1 demande légitime sur 8 est refusée à tort.",
        en: "RedBench, on llama3.2:3b: attack success falls from 53.3% (16 of 30 scenarios) with no defense to 0% (0 of 30) with every defense. A bypass set of 8 cases still gets 12.5% through, and 1 of 8 legitimate requests is wrongly refused.",
      },
      links: [
        { label: CASE, href: "/work/redbench/" },
        { label: REPO, href: `${GITHUB}/redbench` },
      ],
    },
    {
      say: {
        fr: "TrailHound : 119 tests et 98 % de couverture de lignes, au dernier lancement local noté dans son README.",
        en: "TrailHound: 119 tests and 98% line coverage, at the last local run recorded in its README.",
      },
      links: [
        { label: CASE, href: "/work/keyleak-trailhound/" },
        { label: REPO, href: `${GITHUB}/trailhound` },
      ],
    },
  ],
};

export const indexCopy = {
  title: { fr: "Tous les autres projets", en: "Everything else" },
  filter: { fr: "Filtrer :", en: "Filter:" },
  all: { fr: "Tout", en: "All" },
  domains: {
    cloud: { fr: "Cloud", en: "Cloud" },
    offense: { fr: "Offensif", en: "Offense" },
    detection: { fr: "Détection", en: "Detection" },
    ai: { fr: "Sécurité de l'IA", en: "AI security" },
  } satisfies Record<Domain, L>,
  shown: { fr: "projets affichés", en: "projects shown" },
};

export const indexEntries: readonly IndexEntry[] = [
  {
    id: "taintline",
    name: "taintline",
    domains: ["ai"],
    say: {
      fr: "Suivi de teinte sur les traces d'un agent IA : ce qu'il a fait après avoir lu une page piégée, quels secrets sont sortis, et une garde qui bloque l'appel.",
      en: "Taint tracking over an AI agent's traces: what it did after reading a poisoned page, which secrets left, and a runtime guard that blocks the call.",
    },
    links: [
      { label: REPO, href: `${GITHUB}/taintline` },
      { label: WALKTHROUGH, href: `${PAGES}/taintline/` },
      { label: ACTION, href: `${MARKETPLACE}/taintline-ai-agent-trace-audit` },
    ],
    language: "Python",
  },
  {
    id: "detforge",
    name: "detforge",
    domains: ["detection"],
    say: {
      fr: "Tests unitaires et CI pour les règles Sigma : la règle se déclenche encore sur son attaque et pas sur du trafic bénin, puis elle est convertie pour Splunk et Elastic.",
      en: "Unit tests and CI for Sigma rules: the rule still fires on its attack and not on benign traffic, then it is converted to Splunk and Elastic.",
    },
    links: [
      { label: REPO, href: `${GITHUB}/detforge` },
      { label: { fr: "Lab de règles", en: "Rule lab" }, href: `${PAGES}/detforge/` },
      { label: ACTION, href: `${MARKETPLACE}/detforge-sigma-rule-tests` },
    ],
    language: "Python",
  },
  {
    id: "loot",
    name: "loot",
    domains: ["offense"],
    say: {
      fr: "Regarde aux mêmes endroits qu'un infostealer sur votre ordinateur, note le résultat et donne un correctif par trouvaille.",
      en: "Checks the same places an infostealer does on your laptop, grades the result and gives one fix per finding.",
    },
    links: [
      { label: REPO, href: `${GITHUB}/loot` },
      { label: WALKTHROUGH, href: `${PAGES}/loot/` },
    ],
    language: "Python",
  },
  {
    id: "footprint",
    name: "footprint",
    domains: ["offense"],
    say: {
      fr: "OSINT passif sur un seul écran : ce qu'un inconnu trouve à partir d'un nom, d'un numéro, d'un domaine ou d'une entreprise, avec les sources et un niveau de confiance.",
      en: "Passive OSINT on one screen: what a stranger finds from a name, a phone number, a domain or a company, with sources and confidence.",
    },
    links: [
      { label: REPO, href: `${GITHUB}/footprint` },
      { label: WALKTHROUGH, href: `${PAGES}/footprint/` },
    ],
    language: "Python",
  },
  {
    id: "soc-llm-bench",
    name: "soc-llm-bench",
    domains: ["ai", "detection"],
    say: {
      fr: "Banc d'essai de petits LLM ouverts pour un SOC : tri d'alertes, mappage ATT&CK, extraction d'indicateurs et CVE inventées.",
      en: "A benchmark of small open LLMs for a SOC: alert triage, ATT&CK mapping, IOC extraction and CVE hallucination.",
    },
    links: [{ label: REPO, href: `${GITHUB}/soc-llm-bench` }],
    language: "Python",
  },
  {
    id: "soc-lab",
    name: "Distributed SOC lab",
    domains: ["detection"],
    say: {
      fr: "Un SOC sur deux machines avec Wazuh, Shuffle, TheHive et Cortex : un test Atomic Red Team de persistance par cron va du poste à un cas TheHive classé, sans intervention.",
      en: "A two-host SOC with Wazuh, Shuffle, TheHive and Cortex: an Atomic Red Team cron persistence test goes from the endpoint to a classified TheHive case without anyone touching it.",
    },
    links: [{ label: REPO, href: `${GITHUB}/distributed-soc-lab` }],
  },
  {
    id: "recontool",
    name: "ReconTool",
    domains: ["detection", "offense"],
    say: {
      fr: "Détection d'intrusion réseau pour le lab : des agents Scapy repèrent les balayages de ports, les SYN floods et l'ARP spoofing, mappés sur ATT&CK.",
      en: "Network intrusion detection for the lab: Scapy agents catch port sweeps, SYN floods and ARP spoofing, mapped to ATT&CK.",
    },
    links: [{ label: REPO, href: `${GITHUB}/NetworkReconnaissanceTool` }],
    language: "Python",
  },
  {
    id: "urlphishingdetector",
    name: "URLPhishingDetector",
    domains: ["detection"],
    say: {
      fr: "Tri explicable d'URL et de fichiers .eml de phishing : un arbre de décision entraîné sur 88 647 URL, et des règles d'analyste.",
      en: "Explainable triage of phishing URLs and .eml files: a decision tree trained on 88,647 URLs, plus analyst rules.",
    },
    links: [
      { label: REPO, href: `${GITHUB}/URLPhishingDetector` },
      { label: DEMO, href: `${PAGES}/URLPhishingDetector/` },
    ],
    language: "Python",
  },
  {
    id: "flowmap",
    name: "flowmap",
    domains: ["detection"],
    say: {
      fr: "Trie des connexions réseau sans étiquettes, puis montre où cela casse : 89 % bien triées, mais 3 vraies alertes sur 100 sur un réseau réaliste.",
      en: "Sorts network connections without labels, then shows where that breaks: 89% sorted right, but 3 real alerts out of 100 on a realistic network.",
    },
    links: [
      { label: REPO, href: `${GITHUB}/AI-For-Packet-Classification` },
      { label: DEMO, href: `${PAGES}/AI-For-Packet-Classification/` },
    ],
    language: "Python",
  },
  {
    id: "packetnest",
    name: "PacketNest",
    domains: ["cloud"],
    say: {
      fr: "L'application cible de SkyLoop : un petit SaaS multi-entreprises d'analyse de captures réseau, déployé sur AWS.",
      en: "SkyLoop's target app: a small multi-tenant SaaS for network capture analysis, deployed on AWS.",
    },
    links: [{ label: REPO, href: `${GITHUB}/packetnest` }],
    language: "Python",
  },
];
