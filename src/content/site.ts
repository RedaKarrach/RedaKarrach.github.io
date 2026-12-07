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
  orbitAria: { fr: "Mes outils", en: "My tools" },
  portraitAlt: {
    fr: "Portrait de Mohamed Reda Karrach",
    en: "Portrait of Mohamed Reda Karrach",
  },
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

/** Labels of the numbers under the hero. The numbers themselves are counted from the data. */
export const factsCopy = {
  aria: { fr: "En chiffres", en: "In numbers" },
  tools: { fr: "outils open source", en: "open-source tools" },
  labs: { fr: "labs et projets", en: "labs and projects" },
  techniques: {
    fr: "techniques ATT&CK détectées ou validées",
    en: "ATT&CK techniques detected or validated",
  },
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
  /** What the tool really produces: recordings and reports, in display order. */
  media: ToolShot[];
  /** Another tool of mine that picks up where this one stops. */
  companion?: { id: string; note: L };
}

/**
 * One piece of real output. Recordings come from each repository's own demo
 * script; reports are the files the tool wrote on its simulated incident.
 */
export interface ToolShot {
  kind: "recording" | "report" | "dashboard";
  src: string;
  /** Still frame shown to visitors who ask for reduced motion. */
  still?: string;
  width: number;
  height: number;
  alt: L;
  caption: L;
  /** A full-page capture, scrolled inside a fixed frame. */
  tall?: boolean;
  /** Where the complete, live version can be opened. */
  href?: string;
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
    media: [
      {
        kind: "recording",
        src: "/demos/loot.webp",
        still: "/demos/loot-still.webp",
        width: 724,
        height: 710,
        alt: {
          fr: "Enregistrement de loot scan sur un dossier de démonstration",
          en: "Recording of loot scan on a demo home folder",
        },
        caption: {
          fr: "loot scan sur un dossier piégé pour la démo : la note, puis ce qu'un infostealer emporterait.",
          en: "loot scan on a folder planted for the demo: the grade, then what an infostealer would leave with.",
        },
      },
    ],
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
    media: [
      {
        kind: "recording",
        src: "/demos/keyleak.webp",
        still: "/demos/keyleak-still.webp",
        width: 960,
        height: 677,
        alt: {
          fr: "Enregistrement de keyleak sur une clé AWS de test",
          en: "Recording of keyleak investigating a test AWS key",
        },
        caption: {
          fr: "investigate trouve l'utilisateur et la clé créés par l'attaquant, sweep liste ce qui tourne encore, contain désactive la clé.",
          en: "investigate finds the user and key the attacker created, sweep lists what is still running, contain switches the key off.",
        },
      },
      {
        kind: "report",
        src: "/demos/keyleak-report.webp",
        width: 960,
        height: 3323,
        tall: true,
        alt: {
          fr: "Rapport d'incident HTML écrit par keyleak report",
          en: "HTML incident report written by keyleak report",
        },
        caption: {
          fr: "Le rapport HTML de keyleak report : verdict, pivots, chronologie, ressources encore actives et message prêt pour le support AWS.",
          en: "The HTML file keyleak report writes: verdict, pivots, timeline, resources still running and a ready AWS Support message.",
        },
      },
    ],
    companion: {
      id: "trailhound",
      note: {
        fr: "keyleak contient, TrailHound mesure l'étendue : une fois la clé désactivée, TrailHound suit toute la piste de l'attaquant.",
        en: "keyleak contains, TrailHound scopes: once the key is off, TrailHound follows the attacker's whole trail.",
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
    id: "trailhound",
    name: "TrailHound",
    question: {
      fr: "La clé est désactivée. Qu'a fait l'attaquant avec, et que faut-il révoquer d'autre ?",
      en: "The key is off. What did the attacker do with it, and what else must be revoked?",
    },
    body: {
      fr: "TrailHound enquête dans les logs AWS CloudTrail. À partir de l'identifiant d'une clé fuitée (jamais le secret), il suit chaque appel d'API, les rôles endossés, les clés et les utilisateurs créés, puis écrit un rapport HTML unique.",
      en: "TrailHound investigates AWS CloudTrail logs. From a leaked key ID (never the secret), it follows every API call, the roles assumed, the keys and users created, then writes one HTML report.",
    },
    points: [
      {
        fr: "Règles de détection mappées sur MITRE ATT&CK, règles Sigma acceptées",
        en: "Detection rules mapped to MITRE ATT&CK, Sigma rules accepted",
      },
      {
        fr: "Hors ligne sur des fichiers de logs, ou en lecture seule sur AWS",
        en: "Offline on log files, or read-only against AWS",
      },
      {
        fr: "Liste de révocation avec la commande AWS CLI de chaque élément",
        en: "Revoke list with the AWS CLI command for each item",
      },
    ],
    stack: ["Python", "DuckDB", "Sigma", "STIX 2.1"],
    repo: "https://github.com/RedaKarrach/trailhound",
    walkthrough: "https://redakarrach.github.io/trailhound/",
    media: [
      {
        kind: "recording",
        src: "/demos/trailhound.gif",
        still: "/demos/trailhound-still.webp",
        width: 1200,
        height: 900,
        alt: {
          fr: "Enregistrement de trailhound simulate puis trailhound investigate",
          en: "Recording of trailhound simulate, then trailhound investigate",
        },
        caption: {
          fr: "simulate écrit une semaine de logs avec trois attaques cachées, investigate remonte la piste, les trouvailles et la liste de révocation.",
          en: "simulate writes a week of logs with three hidden attacks, investigate prints the trail, the findings and the revoke list.",
        },
      },
      {
        kind: "report",
        src: "/demos/trailhound-report.webp",
        still: "/demos/trailhound-report-still.webp",
        width: 880,
        height: 523,
        href: "https://redakarrach.github.io/trailhound/report.html",
        alt: {
          fr: "Parcours du rapport HTML de TrailHound sur l'incident simulé",
          en: "Tour of TrailHound's HTML report on the simulated incident",
        },
        caption: {
          fr: "Le rapport, section par section : résumé, kill chain, chronologie, graphe d'attaque et liste de révocation. L'exemple complet est en ligne.",
          en: "The report, section by section: summary, kill chain, timeline, attack graph and revoke list. The complete sample is online.",
        },
      },
    ],
    companion: {
      id: "keyleak",
      note: {
        fr: "keyleak fait la première réponse et désactive la clé, TrailHound reprend ensuite ses pistes pour l'analyse complète.",
        en: "keyleak is the first response and switches the key off, then TrailHound picks up its leads for the full forensics.",
      },
    },
    demo: { cmd: "trailhound investigate --access-key AKIAIOSFODNN7EXAMPLE", lines: [] },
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
    media: [
      {
        kind: "recording",
        src: "/demos/detforge.webp",
        still: "/demos/detforge-still.webp",
        width: 724,
        height: 476,
        alt: {
          fr: "Enregistrement de detforge test sur les règles Sigma",
          en: "Recording of detforge testing the Sigma rules",
        },
        caption: {
          fr: "detforge test : deux règles passent, une règle simplifiée échoue sur ses quasi-faux positifs, le correctif repasse.",
          en: "detforge test: two rules pass, a simplified rule fails against its near-miss events, the fix passes again.",
        },
      },
    ],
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
    media: [
      {
        kind: "recording",
        src: "/demos/taintline.webp",
        still: "/demos/taintline-still.webp",
        width: 876,
        height: 458,
        alt: {
          fr: "Enregistrement de taintline simulate, analyze puis guard replay",
          en: "Recording of taintline simulate, analyze, then guard replay",
        },
        caption: {
          fr: "Une page web détourne un agent simulé : analyze nomme l'injection et ce qui est sorti, guard replay montre où l'appel aurait été bloqué.",
          en: "A web page hijacks a simulated agent: analyze names the injection and what left, guard replay shows where the call would have been blocked.",
        },
      },
      {
        kind: "dashboard",
        src: "/demos/taintline-dashboard.webp",
        still: "/demos/taintline-dashboard-still.webp",
        width: 1000,
        height: 719,
        alt: {
          fr: "Tableau de bord d'investigation de taintline, onglet par onglet",
          en: "taintline's investigation dashboard, tab by tab",
        },
        caption: {
          fr: "Le tableau de bord écrit par analyze --dashboard : vue d'ensemble, chronologie, trouvailles, graphe d'attaque, indicateurs et garde.",
          en: "The dashboard analyze --dashboard writes: overview, timeline, findings, attack graph, indicators and guard.",
        },
      },
      {
        kind: "report",
        src: "/demos/taintline-report.webp",
        width: 960,
        height: 1318,
        tall: true,
        alt: {
          fr: "Rapport forensique HTML de taintline",
          en: "taintline's HTML forensic report",
        },
        caption: {
          fr: "Le rapport forensique : chaque trouvaille avec sa chaîne de preuves et ses correspondances MITRE ATLAS, ATT&CK et OWASP.",
          en: "The forensic report: every finding with its evidence chain and its MITRE ATLAS, ATT&CK and OWASP mappings.",
        },
      },
    ],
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
  },
  {
    id: "mcpot",
    name: "mcpot",
    question: {
      fr: "Que viennent chercher les attaquants et les agents IA sur un serveur MCP ?",
      en: "What do attackers and AI agents come looking for on an MCP server?",
    },
    body: {
      fr: "mcpot est un piège MCP dont les prises deviennent des règles de détection, et un auditeur qui applique ces mêmes règles à vos serveurs MCP et aux configurations de vos clients (Claude, Cursor, VS Code, Codex, Zed...).",
      en: "mcpot is an MCP honeypot whose catches become detection rules, and an auditor that runs the same rules against your MCP servers and your client configs (Claude, Cursor, VS Code, Codex, Zed...).",
    },
    points: [
      {
        fr: "Audit des outils : instructions cachées, fichiers sensibles, paramètres d'exfiltration",
        en: "Tool audit: hidden instructions, sensitive files, exfiltration parameters",
      },
      {
        fr: "Piège avec honeytokens propres à chaque visiteur, sessions classées et mappées sur MITRE ATLAS et ATT&CK",
        en: "Trap with per-visitor honeytokens, sessions labelled and mapped to MITRE ATLAS and ATT&CK",
      },
      {
        fr: "Action GitHub : les trouvailles arrivent dans Code scanning (SARIF)",
        en: "GitHub Action: findings land in Code scanning (SARIF)",
      },
    ],
    stack: ["Python", "MCP", "MITRE ATLAS", "SARIF", "GitHub Actions"],
    repo: "https://github.com/RedaKarrach/mcpot",
    walkthrough: "https://redakarrach.github.io/mcpot/",
    media: [
      {
        kind: "recording",
        src: "/demos/mcpot.webp",
        still: "/demos/mcpot-still.webp",
        width: 1004,
        height: 530,
        alt: {
          fr: "Enregistrement de mcpot : audit d'un serveur, piège, règle candidate puis audit de configuration",
          en: "Recording of mcpot: server audit, trap, candidate rule, then config audit",
        },
        caption: {
          fr: "Un scan repère une description d'outil empoisonnée, le piège classe ses visiteurs, une charge kubectl inconnue devient une règle, puis l'audit de configuration la signale.",
          en: "A scan flags a poisoned tool description, the trap labels its visitors, an unknown kubectl payload becomes a rule, then the config audit flags it.",
        },
      },
    ],
    companion: {
      id: "taintline",
      note: {
        fr: "taintline suit une injection dans les traces d'un agent, mcpot la cherche en amont, dans les outils et les configurations.",
        en: "taintline follows an injection through an agent's trace, mcpot looks for it upstream, in the tools and the configs.",
      },
    },
    demo: {
      cmd: "mcpot audit config app --rules rules",
      lines: [
        { text: "[HIGH] MCPOT-010 plaintext-secret  .vscode/mcp.json", tone: "bad" },
        { text: "[HIGH] MCPOT-025 args-kubectl-get-secrets  .mcp.json", tone: "bad" },
        { text: "[MEDIUM] MCPOT-011 unpinned-package  .codex/config.toml", tone: "warn" },
        { text: "4 findings (2 high, 2 medium)", tone: "dim" },
      ],
    },
  },
  {
    id: "soc-llm-bench",
    name: "soc-llm-bench",
    question: {
      fr: "Quel petit modèle open source un SOC peut-il héberger, et pour quelle tâche ?",
      en: "Which small open model can a SOC host, and for which job?",
    },
    body: {
      fr: "soc-llm-bench fait passer plusieurs petits LLM sur les mêmes tâches SOC (classer une alerte, donner la technique ATT&CK, extraire les IOC, résister à de faux CVE), mesure qualité, coût et erreurs, puis recommande le plus petit modèle qui respecte la politique du SOC.",
      en: "soc-llm-bench runs several small LLMs on the same SOC tasks (classify an alert, name the ATT&CK technique, extract IOCs, resist fake CVEs), measures quality, cost and failure modes, then recommends the smallest model that meets the SOC's policy.",
    },
    points: [
      {
        fr: "Compte d'abord les attaques classées « normal » et les IOC inventés",
        en: "Counts attacks labelled normal and invented IOCs first",
      },
      {
        fr: "Mode hybride : la regex extrait, le modèle qualifie seulement le rôle de chaque IOC",
        en: "Hybrid mode: regex extracts, the model only labels each IOC's role",
      },
      {
        fr: "Hugging Face (fp16 ou 4 bits) ou Ollama en local, mémoire GPU et latence mesurées",
        en: "Hugging Face (fp16 or 4-bit) or local Ollama, GPU memory and latency measured",
      },
    ],
    stack: ["Python", "transformers", "Ollama", "MITRE ATT&CK"],
    repo: "https://github.com/RedaKarrach/soc-llm-bench",
    media: [
      {
        kind: "recording",
        src: "/demos/soc-llm-bench.webp",
        still: "/demos/soc-llm-bench-still.webp",
        width: 1100,
        height: 461,
        alt: {
          fr: "Enregistrement de socbench iocs sur une ligne de rapport d'incident",
          en: "Recording of socbench iocs on one line of an incident report",
        },
        caption: {
          fr: "socbench iocs : les indicateurs neutralisés (91.215.85[.]17, hxxp://...) sont remis en clair et classés public ou privé avant de passer au modèle.",
          en: "socbench iocs: defanged indicators (91.215.85[.]17, hxxp://...) are restored and tagged public or private before the model sees them.",
        },
      },
    ],
    demo: {
      cmd: "socbench run -c configs/default.yaml",
      lines: [],
    },
  },
  {
    id: "footprint",
    name: "footprint",
    question: {
      fr: "Que peut trouver un inconnu à partir d'un nom et d'un numéro ?",
      en: "What can a stranger find from a name and a phone number?",
    },
    body: {
      fr: "footprint fait la reconnaissance passive qu'un inconnu patient ferait : à partir d'un nom, d'un numéro, d'un pseudo ou d'un domaine, il interroge les sources publiques et dit ce qu'il a trouvé et avec quelle certitude.",
      en: "footprint does the passive recon a patient stranger would: from a name, a number, a handle or a domain, it queries public sources and says what it found and how sure it is.",
    },
    points: [
      {
        fr: "Personne : pseudos vérifiés sur 63 sites, commits GitHub, fuites de données, numéro analysé hors ligne",
        en: "Person: handles checked on 63 sites, GitHub commits, breaches, phone number parsed offline",
      },
      {
        fr: "Domaine : DNS et usurpation d'e-mail, sous-domaines, Wayback Machine, Shodan",
        en: "Domain: DNS and mail spoofing, subdomains, Wayback Machine, Shodan",
      },
      {
        fr: "Lecture seule ; la version publique refuse toute recherche de personne",
        en: "Read-only; the public build refuses any person lookup",
      },
    ],
    stack: ["Python", "OSINT", "Docker"],
    repo: "https://github.com/RedaKarrach/footprint",
    walkthrough: "https://redakarrach.github.io/footprint/",
    media: [
      {
        kind: "recording",
        src: "/demos/footprint.webp",
        still: "/demos/footprint-still.webp",
        width: 724,
        height: 615,
        alt: {
          fr: "Enregistrement de footprint sur une personne fictive puis sur une entreprise",
          en: "Recording of footprint on a made-up person, then on a company",
        },
        caption: {
          fr: "Une personne fictive à partir d'un nom, d'un numéro et d'un pseudo, puis une entreprise à partir de son domaine.",
          en: "A made-up person from a name, a number and a handle, then a company from its domain.",
        },
      },
      {
        kind: "dashboard",
        src: "/demos/footprint-web.webp",
        width: 1160,
        height: 1360,
        alt: {
          fr: "Interface web locale de footprint",
          en: "footprint's local web interface",
        },
        caption: {
          fr: "footprint web : le même moteur dans un formulaire local, les trouvailles arrivent en direct.",
          en: "footprint web: the same engine behind a local form, findings arrive live.",
        },
      },
    ],
    demo: {
      cmd: 'footprint company "Halvard Logistics" -d halvardlogistics.example',
      lines: [],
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
  /** Images under /public/screenshots/<dir>/, in story order; sizes come from screenshots.json. */
  shots?: { dir: string; file: string; alt: L }[];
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
    shots: [
      {
        dir: "soc-lab",
        file: "01-wazuh-overview",
        alt: { fr: "Vue d'ensemble Wazuh", en: "Wazuh overview" },
      },
      {
        dir: "soc-lab",
        file: "04-shuffle-playbook-overview",
        alt: { fr: "Vue d'ensemble du playbook Shuffle", en: "Shuffle playbook overview" },
      },
      {
        dir: "soc-lab",
        file: "08-shuffle-execution-t1543",
        alt: { fr: "Exécution du playbook pour T1543", en: "Playbook execution for T1543" },
      },
      {
        dir: "soc-lab",
        file: "14-cortex-urlhaus-report",
        alt: { fr: "Rapport Cortex URLhaus", en: "Cortex URLhaus report" },
      },
      {
        dir: "soc-lab",
        file: "11-thehive-case-t1053",
        alt: {
          fr: "Cas TheHive créé automatiquement pour T1053.003",
          en: "TheHive case created automatically for T1053.003",
        },
      },
    ],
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
      fr: "Cinq outils en ligne de commande, en lecture seule par défaut, livrés avec leurs tests.",
      en: "Five command-line tools, read-only by default, shipped with their tests.",
    },
    repo: { fr: "Code", en: "Code" },
    walkthrough: { fr: "Guide", en: "Walkthrough" },
    kinds: {
      recording: { fr: "Enregistrement", en: "Recording" },
      report: { fr: "Rapport", en: "Report" },
      dashboard: { fr: "Tableau de bord", en: "Dashboard" },
    },
    simulated: {
      fr: "Tout ce qui suit est une vraie sortie des outils, sur des données simulées : chaque valeur affichée est fictive.",
      en: "Everything below is real output from the tools, on simulated data: every value shown is fake.",
    },
    full: { fr: "Rapport complet", en: "Full report" },
    enlarge: { fr: "Agrandir", en: "Enlarge" },
    close: { fr: "Fermer", en: "Close" },
    companion: { fr: "Complémentaire de", en: "Works with" },
    sessions: { fr: "Aller à un outil", en: "Jump to a tool" },
  },
  labs: {
    kicker: { fr: "Projets et labs", en: "Projects and labs" },
    title: { fr: "Construit, cassé, documenté.", en: "Built, broken, documented." },
    repo: { fr: "Dépôt", en: "Repository" },
    matrix: { fr: "techniques dans la matrice", en: "techniques in the matrix" },
    previous: { fr: "Capture précédente", en: "Previous screenshot" },
    screens: { fr: "Captures du lab", en: "Lab screenshots" },
    next: { fr: "Capture suivante", en: "Next screenshot" },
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
    card: {
      availability: { fr: "Disponibilité", en: "Availability" },
      focus: { fr: "Domaines", en: "Focus" },
      base: { fr: "Basé à", en: "Based in" },
      time: { fr: "heure locale", en: "local time" },
      langs: { fr: "Langues", en: "Languages" },
    },
    title: { fr: "Parlons-en.", en: "Let's talk." },
    sub: {
      fr: "Un stage, une question, une collaboration ? J'y réponds vite.",
      en: "An internship, a question, a collaboration? I reply fast.",
    },
    copy: { fr: "Copier", en: "Copy" },
    copied: { fr: "Copié", en: "Copied" },
  },
};
