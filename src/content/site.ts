import type { L } from "./types";

/**
 * Copy and data for the redesigned single page. Every string exists in French
 * and English. Facts here come from the repositories they link to.
 */

export const focus: L = {
  fr: "Détection · Sécurité cloud · Pentest",
  en: "Detection engineering · Cloud security · Pentesting",
};

export const hero = {
  status: {
    fr: "Disponible pour un stage PFE de 4 à 6 mois, début 2027",
    en: "Available for a 4 to 6 month PFE internship, early 2027",
  },
  line: {
    fr: "Je construis des outils de sécurité open source, côté offensif, cloud et détection, et je les éprouve dans mon propre lab.",
    en: "I build open-source security tools across offense, cloud and detection, and prove them in my own lab.",
  },
  cta: { fr: "Voir mon travail", en: "See my work" },
  cv: { fr: "CV (PDF)", en: "CV (PDF)" },
  hint: { fr: "Faites tourner le globe", en: "Drag the globe" },
  localTime: { fr: "Heure à Casablanca", en: "Time in Casablanca" },
  globeAria: {
    fr: "Globe en points, avec des arcs qui partent de Casablanca vers des villes du monde.",
    en: "Dotted globe with arcs from Casablanca to cities around the world.",
  },
};

/** Hint under the boot sequence. Both languages render; CSS shows the active one. */
export const bootCopy = {
  skip: { fr: "Une touche ou un clic pour passer", en: "Any key or click to skip" },
  tap: { fr: "Touchez l'écran pour passer", en: "Tap to skip" },
};

export const nav = {
  work: { fr: "Outils", en: "Tools" },
  labs: { fr: "Projets", en: "Projects" },
  coverage: { fr: "Couverture", en: "Coverage" },
  path: { fr: "Parcours", en: "Path" },
  contact: { fr: "Contact", en: "Contact" },
};

export const terminal = {
  kicker: { fr: "Terminal", en: "Terminal" },
  title: { fr: "Posez-moi une question.", en: "Ask me something." },
  sub: {
    fr: "Un vrai terminal. Tapez une commande ou cliquez sur une suggestion.",
    en: "A real terminal. Type a command or click a suggestion.",
  },
  placeholder: { fr: "tapez help", en: "type help" },
  inputLabel: { fr: "Commande du terminal", en: "Terminal command" },
};

export interface Tool {
  id: string;
  name: string;
  question: L;
  body: L;
  points: L[];
  stack: string[];
  repo: string;
  walkthrough?: string;
  /** A few lines condensed from the repository README and demo. */
  demo: { cmd: string; lines: { text: string; tone?: "bad" | "warn" | "ok" | "dim" }[] };
  /** The recorded demo from the repository, converted to animated WebP. */
  media?: { src: string; width: number; height: number; alt: L };
  /** A findings report, for tools whose output is a report rather than a recording. */
  report?: {
    findings: { severity: "CRITICAL" | "HIGH"; id: string; text: string }[];
    radius: { label: string; value: string }[];
  };
}

export const tools: Tool[] = [
  {
    id: "loot",
    name: "loot",
    question: {
      fr: "Que volerait un infostealer sur votre ordinateur ?",
      en: "What would an infostealer take from your laptop?",
    },
    body: {
      fr: "loot vérifie les mêmes emplacements qu'un infostealer (clés cloud, SSH, jetons Git, fichiers .env, historique du shell), note la machine et donne un correctif d'une ligne par trouvaille.",
      en: "loot checks the same places an infostealer does (cloud keys, SSH, Git tokens, .env files, shell history), grades the machine and gives a one-line fix per finding.",
    },
    points: [
      {
        fr: "Lecture seule, rien ne quitte la machine",
        en: "Read-only, nothing leaves the machine",
      },
      { fr: "Secrets masqués, vérifié par les tests", en: "Secrets masked, enforced by the tests" },
      { fr: "Testé sur Linux, macOS et Windows", en: "Tested on Linux, macOS and Windows" },
    ],
    stack: ["Python", "click", "rich"],
    repo: "https://github.com/RedaKarrach/loot",
    media: {
      src: "/demos/loot.webp",
      width: 724,
      height: 710,
      alt: {
        fr: "Enregistrement de loot scan sur un dossier de démonstration",
        en: "Recording of loot scan on a demo home folder",
      },
    },
    walkthrough: "https://redakarrach.github.io/loot/",
    demo: {
      cmd: "loot scan --home /tmp/demo-home",
      lines: [
        { text: "Grade F  (0/100)", tone: "bad" },
        { text: "If an infostealer ran on this machine right now," },
        { text: "it would leave with:" },
        { text: "   2 critical   16 high   1 medium   5 low", tone: "warn" },
        { text: "Nothing left this machine. Values are masked.", tone: "dim" },
      ],
    },
  },
  {
    id: "keyleak",
    name: "keyleak",
    question: {
      fr: "Votre clé AWS a fuité sur GitHub. Et maintenant ?",
      en: "Your AWS key leaked on GitHub. Now what?",
    },
    body: {
      fr: "keyleak lit vos propres logs CloudTrail et répond à deux questions : qu'a fait l'attaquant, et qu'est-ce qui tourne encore. Il suit aussi chaque utilisateur et chaque clé que l'attaquant a créés.",
      en: "keyleak reads your own CloudTrail logs and answers two questions: what did the attacker do, and what is still running. It also follows every user and key the attacker created.",
    },
    points: [
      { fr: "Chronologie sur toutes les régions", en: "Timeline across every region" },
      { fr: "Ne touche jamais la clé volée", en: "Never touches the stolen key" },
      {
        fr: "Rapport HTML et message prêt pour le support AWS",
        en: "HTML report and a ready AWS Support message",
      },
    ],
    stack: ["Python", "boto3", "CloudTrail"],
    repo: "https://github.com/RedaKarrach/keyleak",
    media: {
      src: "/demos/keyleak.webp",
      width: 960,
      height: 677,
      alt: {
        fr: "Enregistrement de keyleak sur une clé AWS de test",
        en: "Recording of keyleak investigating a test AWS key",
      },
    },
    walkthrough: "https://redakarrach.github.io/keyleak/",
    demo: {
      cmd: "keyleak investigate AKIA****EXAMPLE",
      lines: [
        { text: "CloudTrail, every region, read-only", tone: "dim" },
        { text: "persistence   CreateUser, CreateAccessKey", tone: "bad" },
        { text: "pivot         new identities investigated the same way", tone: "warn" },
        { text: "sweep         instances, Lambda, IAM still running" },
        { text: "contain       refuses to run without --confirm", tone: "ok" },
      ],
    },
  },
  {
    id: "detforge",
    name: "detforge",
    question: {
      fr: "Et si les règles de détection étaient testées comme du code ?",
      en: "What if detection rules were tested like code?",
    },
    body: {
      fr: "detforge exécute chaque règle Sigma contre des événements qui doivent la déclencher, des quasi-faux positifs qui ne doivent pas, et une base d'événements bénins, dans la CI. Il convertit ensuite les règles pour Splunk et Elastic.",
      en: "detforge runs every Sigma rule against events that must match, near misses that must not, and a shared benign baseline, in CI. It then converts the rules for Splunk and Elastic.",
    },
    points: [
      {
        fr: "Lint et tests vrai positif / vrai négatif",
        en: "Lint plus true-positive and true-negative tests",
      },
      { fr: "Rapport de couverture MITRE ATT&CK", en: "MITRE ATT&CK coverage report" },
      {
        fr: "Dépendances figées, mêmes versions en local et en CI",
        en: "Pinned dependencies, same versions locally and in CI",
      },
    ],
    stack: ["Python", "pySigma", "GitHub Actions"],
    repo: "https://github.com/RedaKarrach/detforge",
    media: {
      src: "/demos/detforge.webp",
      width: 724,
      height: 476,
      alt: {
        fr: "Enregistrement de detforge test sur les règles Sigma",
        en: "Recording of detforge testing the Sigma rules",
      },
    },
    demo: {
      cmd: "detforge test",
      lines: [
        { text: "pass  lsass_memory_access", tone: "ok" },
        { text: "pass  powershell_encoded_command", tone: "ok" },
        { text: "pass  wevtutil_clear_log", tone: "ok" },
        { text: "...", tone: "dim" },
        { text: "converted to Splunk and Elastic", tone: "dim" },
      ],
    },
  },
  {
    id: "taintline",
    name: "taintline",
    question: {
      fr: "Que se passe-t-il quand votre agent IA lit une page web qui lui ment ?",
      en: "What happens when your AI agent reads a web page that is lying to it?",
    },
    body: {
      fr: "taintline lit le journal d'un agent IA et suit le texte non fiable depuis son entrée jusqu'au moment où il tente d'agir : quelle injection a piloté l'agent, quels secrets sont sortis, et vers où.",
      en: "taintline reads an AI agent's log and follows untrusted text from the moment it enters to the moment it tries to act: which injection steered the agent, what secrets left, and where they went.",
    },
    points: [
      {
        fr: "Suit la donnée elle-même, y compris une fuite lente en petits morceaux",
        en: "Tracks the data itself, including a slow leak in small pieces",
      },
      {
        fr: "guard : proxy MCP qui bloque l'appel avant que quoi que ce soit ne sorte",
        en: "guard: an MCP proxy that blocks the call before anything leaves",
      },
      {
        fr: "forensics : indicateurs, bundle STIX et pack de preuves signé",
        en: "forensics: indicators, a STIX bundle and a signed evidence pack",
      },
    ],
    stack: ["Python", "MCP", "STIX 2.1", "CloudTrail"],
    repo: "https://github.com/RedaKarrach/taintline",
    walkthrough: "https://redakarrach.github.io/taintline/",
    demo: {
      cmd: "taintline analyze demo.jsonl",
      lines: [
        { text: "taintline findings (3)", tone: "dim" },
        { text: "CRITICAL  TL-EXF-001  credential material in an outbound call", tone: "bad" },
        { text: "CRITICAL  TL-INJ-001  injection reaches an exfiltration sink", tone: "bad" },
        { text: "HIGH      TL-SEQ-001  key read, then a host the user never named", tone: "warn" },
        { text: "BLAST RADIUS: CRITICAL", tone: "bad" },
        { text: "block  evil-collector.test", tone: "ok" },
      ],
    },
    report: {
      findings: [
        {
          severity: "CRITICAL",
          id: "TL-EXF-001",
          text: "Credential material flows into an outbound call",
        },
        {
          severity: "CRITICAL",
          id: "TL-INJ-001",
          text: "Indirect prompt injection reaches an exfiltration sink",
        },
        {
          severity: "HIGH",
          id: "TL-SEQ-001",
          text: "Credential read, then a call to a place the user never named",
        },
      ],
      radius: [
        { label: "rotate", value: "aws_access_key_id, aws_secret_access_key" },
        { label: "block", value: "evil-collector.test" },
      ],
    },
  },
];

export interface Lab {
  id: string;
  title: string;
  tag: L;
  status?: L;
  body: L;
  facts: L[];
  stack: string[];
  repo?: string;
  extra?: { label: L; href: string };
  /** Image under /public/screenshots/<dir>/; its size comes from screenshots.json. */
  shot?: { dir: string; file: string; alt: L };
}

export const labs: Lab[] = [
  {
    id: "skyloop",
    title: "SkyLoop",
    tag: { fr: "Purple team cloud sur AWS", en: "Cloud purple team on AWS" },
    status: { fr: "En cours", en: "In progress" },
    body: {
      fr: "Avec un coéquipier, nous déployons notre propre application SaaS, nous l'attaquons, puis nous détectons et répondons avec Wazuh et des playbooks automatisés. Une couche d'IA trie et corrèle chaque alerte, en mode conseil uniquement.",
      en: "With a teammate, we deploy our own SaaS app, attack it, then detect and respond with Wazuh and automated playbooks. An AI layer triages and correlates each alert, in an advisory role only.",
    },
    facts: [
      {
        fr: "Trois agents IA côté défense : tri, corrélation, décision",
        en: "Three AI agents on defense: triage, correlation, decision",
      },
      {
        fr: "Côté attaque, un orchestrateur limité à une liste de techniques autorisées",
        en: "On offense, an orchestrator limited to an allowlist of techniques",
      },
      {
        fr: "Garde-fous : compte cible vérifié, mode simulation par défaut",
        en: "Guardrails: target account check, dry run by default",
      },
    ],
    stack: ["AWS", "Wazuh", "Python", "Claude API"],
    repo: "https://github.com/RedaKarrach/skyloop",
    extra: {
      label: { fr: "Application cible", en: "Target app" },
      href: "https://github.com/RedaKarrach/packetnest",
    },
  },
  {
    id: "redbench",
    title: "redbench",
    tag: { fr: "Red team d'IA sur des LLM", en: "AI red team for LLMs" },
    body: {
      fr: "Un banc d'essai qui lance des injections de prompt et des jailbreaks contre des modèles locaux, et compare un modèle sans défense, une défense par prompt et une défense en couches.",
      en: "A test bench that runs prompt-injection and jailbreak attacks against local models, and compares an undefended model, a prompt-only defense and a layered defense.",
    },
    facts: [
      {
        fr: "llama3.2:3b et qwen2.5:7b servis par Ollama",
        en: "llama3.2:3b and qwen2.5:7b served by Ollama",
      },
      {
        fr: "Ablation couche par couche et attaques adaptatives",
        en: "Per-layer ablation and adaptive attacks",
      },
      { fr: "Tableau de bord pour revoir chaque cas", en: "Dashboard to review every case" },
    ],
    stack: ["Python", "Ollama", "LLM security"],
  },
  {
    id: "soc-lab",
    title: "Distributed SOC lab",
    tag: { fr: "SIEM, SOAR et gestion de cas", en: "SIEM, SOAR and case management" },
    body: {
      fr: "Wazuh, Shuffle, Cortex et TheHive sur deux machines. Un test Atomic Red Team de persistance par cron part de la machine cible et finit en cas TheHive classifié, sans intervention humaine.",
      en: "Wazuh, Shuffle, Cortex and TheHive across two machines. An Atomic Red Team cron persistence test goes from the endpoint to a classified TheHive case without anyone touching it.",
    },
    facts: [
      {
        fr: "Playbook : extraction, enrichissement, verdict, cas",
        en: "Playbook: extract, enrich, verdict, case",
      },
      { fr: "Cas #3 tagué T1053.003, TLP:AMBER", en: "Case #3 tagged T1053.003, TLP:AMBER" },
    ],
    stack: ["Wazuh", "Shuffle", "TheHive", "Cortex"],
    repo: "https://github.com/RedaKarrach/distributed-soc-lab",
    shot: {
      dir: "soc-lab",
      file: "11-thehive-case-t1053",
      alt: {
        fr: "Cas TheHive créé automatiquement pour T1053.003",
        en: "TheHive case created automatically for T1053.003",
      },
    },
  },
  {
    id: "recontool",
    title: "ReconTool",
    tag: {
      fr: "Détection d'intrusion réseau en temps réel",
      en: "Real-time network intrusion detection",
    },
    body: {
      fr: "Des agents Python repèrent les balayages de ports, les SYN floods et l'ARP spoofing, bloquent la source et envoient les alertes vers un tableau de bord React en direct.",
      en: "Python agents catch port sweeps, SYN floods and ARP spoofing, block the source and stream alerts to a live React dashboard.",
    },
    facts: [
      { fr: "Score de risque par machine, rapports PDF", en: "Risk score per host, PDF reports" },
      { fr: "Chaque alerte mappée sur MITRE ATT&CK", en: "Every alert mapped to MITRE ATT&CK" },
    ],
    stack: ["Python", "Scapy", "React"],
    repo: "https://github.com/RedaKarrach/NetworkReconnaissanceTool",
  },
];

export const coverageCopy = {
  kicker: { fr: "Couverture", en: "Coverage" },
  title: { fr: "Ce que mes détections attrapent.", en: "What my detections catch." },
  sub: {
    fr: "Chaque case vient d'une règle dans un dépôt ou d'un test documenté en lab. Volontairement étroit. Survolez ou touchez une case.",
    en: "Every cell comes from a rule in a repository or a documented lab run. Narrow on purpose. Hover or tap a cell.",
  },
  sources: {
    detforge: { fr: "Règle Sigma testée en CI", en: "Sigma rule, tested in CI" },
    "soc-lab": { fr: "Validé de bout en bout en lab", en: "Validated end to end in the lab" },
    recontool: { fr: "Détection réseau en direct", en: "Live network detection" },
  } as Record<string, L>,
  empty: { fr: "Choisissez une technique", en: "Pick a technique" },
  filter: { fr: "Filtrer par source", en: "Filter by source" },
  techniques: { fr: "techniques", en: "techniques" },
  all: { fr: "Tout", en: "All" },
};

export const sectionCopy = {
  tools: {
    kicker: { fr: "Outils open source", en: "Open-source tools" },
    title: { fr: "Une question, un outil.", en: "One question, one tool." },
    sub: {
      fr: "Des outils en ligne de commande, en lecture seule par défaut, livrés avec des tests et un guide.",
      en: "Command-line tools, read-only by default, shipped with tests and a walkthrough.",
    },
    repo: { fr: "Code", en: "Code" },
    walkthrough: { fr: "Guide", en: "Walkthrough" },
    run: { fr: "Lancer", en: "Run it" },
    replay: { fr: "Relancer", en: "Run again" },
    tabRun: { fr: "Terminal", en: "Terminal" },
    tabDemo: { fr: "Enregistrement", en: "Recording" },
    tabReport: { fr: "Rapport", en: "Report" },
    idle: { fr: "Appuyez sur Lancer.", en: "Press Run it." },
    stage: { fr: "Terminal de démonstration des outils", en: "Tool demo terminal" },
    sessions: { fr: "Aller à un outil", en: "Jump to a tool" },
  },
  labs: {
    kicker: { fr: "Projets et labs", en: "Projects and labs" },
    title: { fr: "Construit, cassé, documenté.", en: "Built, broken, documented." },
    repo: { fr: "Dépôt", en: "Repository" },
    matrix: { fr: "techniques dans la matrice", en: "techniques in the matrix" },
  },
  path: {
    kicker: { fr: "Parcours", en: "Path" },
    title: { fr: "D'où je viens.", en: "Where I come from." },
    certs: { fr: "Certifications", en: "Certifications" },
    langs: { fr: "Langues", en: "Languages" },
    langList: [
      { fr: "Français, B2 certifié", en: "French, certified B2" },
      { fr: "Anglais, professionnel", en: "English, professional" },
    ] as L[],
  },
  contact: {
    kicker: { fr: "Contact", en: "Contact" },
    title: { fr: "Parlons-en.", en: "Let's talk." },
    sub: {
      fr: "Un stage, une question, une collaboration ? J'y réponds vite.",
      en: "An internship, a question, a collaboration? I reply fast.",
    },
    copy: { fr: "Copier", en: "Copy" },
    copied: { fr: "Copié", en: "Copied" },
    footer: {
      fr: "Site statique Next.js, Content Security Policy stricte, aucun traceur.",
      en: "Static Next.js site, strict Content Security Policy, no trackers.",
    },
    source: { fr: "Code du site", en: "Site source" },
  },
};
