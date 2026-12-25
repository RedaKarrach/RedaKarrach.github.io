import type { L } from "./types";

/**
 * The Replay: the leaked-key scenario of the SkyLoop lab, in five ordered steps.
 * Every sentence, command, rule and capture here comes from the SkyLoop
 * repository's own documentation (README, docs/attack-scenarios.md,
 * docs/detection.md, docs/response.md) and its published, masked screenshots.
 * Where the repository publishes no command or no capture, none is shown.
 * No clock times, no durations.
 */

export type KeyState = "active" | "flagged" | "disabled";

/** A mark shown next to a block: a key of `marks` in brands.ts. */
export type MarkKey = string;

export interface ReplayShot {
  /** Key in evidence.json ("<project>/<stem>"); missing when no capture of this step is published. */
  readonly file?: string;
  readonly alt: L;
  readonly caption: L;
}

export interface ReplayStep {
  readonly intruder: {
    readonly say: L;
    /** Commands exactly as the repository's docs or captures give them. */
    readonly cmds?: string[];
    /** Real error output, from the attacker's terminal capture. */
    readonly err?: string;
    /** A plain sentence when there is something to add and no command to show. */
    readonly note?: L;
    /** AWS services the calls touch. */
    readonly services: MarkKey[];
  };
  readonly keyState: KeyState;
  readonly defense: {
    readonly kind: "alert" | "crit" | "act" | "report";
    /** The tool that answers at this step. */
    readonly marks: MarkKey[];
    /** Named in words when no mark spells it out. */
    readonly by?: L;
    readonly say: L;
    /** Plain facts about the detection or the response. */
    readonly facts: L[];
    /** Real output lines, when there are any. */
    readonly out?: string[];
  };
  /** ATT&CK techniques, as mapped in the repository. */
  readonly techniques: { id: string; name: string }[];
  /** Short form of the defense for the case file's table. */
  readonly answer: L;
  readonly shot: ReplayShot;
}

export const replayCopy = {
  title: {
    fr: "Une vraie attaque de mon lab, rejouée.",
    en: "A real attack from my lab, replayed.",
  },
  intro: {
    fr: "Mon coéquipier jouait l'intrus depuis une machine Kali, avec une clé cloud considérée comme fuitée. J'ai construit ce qui le voit et l'arrête. Son chemin dans notre compte AWS, et ce qui a répondu à chaque pas.",
    en: "My teammate played the intruder from a Kali machine, with a cloud key we treated as leaked. I built what sees him and stops him. His path through our AWS account, and what answered at each step.",
  },
  feed: { fr: "Défense", en: "Defense" },
  feedMine: { fr: "· mon travail", en: "· what I built" },
  intruder: { fr: "Intrus", en: "Intruder" },
  defense: { fr: "Défense", en: "Defense" },
  step: { fr: "Étape", en: "Step" },
  keyState: { fr: "État de la clé : ", en: "Key state: " },
  states: {
    active: { fr: "active", en: "active" },
    flagged: { fr: "signalée", en: "flagged" },
    disabled: { fr: "désactivée", en: "disabled" },
  } as Record<KeyState, L>,
  readout: {
    before: { fr: "Avant le premier appel", en: "Before the first call" },
    of: { fr: "sur", en: "of" },
    key: {
      active: { fr: "clé active", en: "key active" },
      flagged: { fr: "clé signalée", en: "key flagged" },
      disabled: { fr: "clé désactivée", en: "key disabled" },
    } as Record<KeyState, L>,
  },
  controls: { fr: "Commandes du replay", en: "Replay controls" },
  play: { fr: "Lire", en: "Play" },
  pause: { fr: "Pause", en: "Pause" },
  again: { fr: "Rejouer", en: "Replay" },
  prev: { fr: "Étape précédente", en: "Previous step" },
  next: { fr: "Étape suivante", en: "Next step" },
  see: { fr: "Voir la capture", en: "See the capture" },
  close: { fr: "Fermer la capture", en: "Close the capture" },
  missing: { fr: "Capture à fournir", en: "Capture to supply" },
  note: {
    fr: "Les étapes 1 à 3 viennent des tours d'attaque, où la réponse automatique était coupée pour observer l'intrus plus longtemps. Les étapes 4 et 5 sont le tour de réponse. Les identifiants de compte, d'utilisateur et de clé sont masqués.",
    en: "Steps 1 to 3 come from the attack rounds, when the automatic response was switched off so we could watch the intruder for longer. Steps 4 and 5 are the response round. Account, user and key identifiers are masked.",
  },
  map: {
    account: { fr: "Le compte AWS du lab", en: "The lab's AWS account" },
    sts: { fr: "qui suis-je ?", en: "who am I?" },
    s3: { fr: "stockage", en: "storage" },
    iam: { fr: "utilisateurs", en: "users" },
    ec2: { fr: "serveurs", en: "servers" },
    polTitle: { fr: "Droits IAM", en: "IAM rights" },
    pol: { fr: "plus de droits", en: "more rights" },
    alert: { fr: "alerte", en: "alert" },
    crit: { fr: "alerte critique", en: "critical alert" },
    disabled: { fr: "clé désactivée", en: "key disabled" },
    refused: { fr: "refusé", en: "refused" },
  },
};

/** How a visitor never sees a real key: the ID is drawn as dots. */
export const MASKED_KEY = "AKIA················";

export const replaySteps: ReplayStep[] = [
  {
    intruder: {
      say: {
        fr: "Une clé cloud fuitée est utilisée pour la première fois",
        en: "A leaked cloud key is used for the first time",
      },
      cmds: ["aws sts get-caller-identity"],
      services: ["aws-sts"],
    },
    keyState: "flagged",
    defense: {
      kind: "alert",
      marks: ["wazuh"],
      say: {
        fr: "La clé est sur une liste de surveillance : alerte",
        en: "The key is on a watch list: alert",
      },
      facts: [
        {
          fr: "Règle Wazuh 100116, niveau 10, sur CloudTrail. ATT&CK T1078.004.",
          en: "Wazuh rule 100116, level 10, on CloudTrail. ATT&CK T1078.004.",
        },
      ],
    },
    techniques: [{ id: "T1078.004", name: "Valid Accounts: Cloud Accounts" }],
    answer: {
      fr: "Règle « clé surveillée utilisée » : alerte",
      en: "Watched-key rule: alert",
    },
    shot: {
      file: "skyloop/detect-leaked-key-cloudtrail",
      alt: {
        fr: "Wazuh : les appels faits avec la clé fuitée arrivent par CloudTrail",
        en: "Wazuh: the calls made with the leaked key arrive through CloudTrail",
      },
      caption: {
        fr: "Étape 1. Les appels de la clé fuitée arrivent dans Wazuh par CloudTrail, avec l'adresse de l'intrus (masquée).",
        en: "Step 1. The leaked key's calls arrive in Wazuh through CloudTrail, with the intruder's address (masked).",
      },
    },
  },
  {
    intruder: {
      say: {
        fr: "Il regarde autour : stockage, utilisateurs et rôles, serveurs",
        en: "Looks around: storage, users and roles, servers",
      },
      cmds: ["aws s3 ls"],
      note: {
        fr: "Puis la liste des utilisateurs et des rôles IAM, puis les instances EC2.",
        en: "Then the IAM users and roles, then the EC2 instances.",
      },
      services: ["aws-s3", "aws-iam", "aws-ec2"],
    },
    keyState: "flagged",
    defense: {
      kind: "alert",
      marks: ["wazuh"],
      say: {
        fr: "Une rafale d'appels de découverte : alerte",
        en: "A burst of discovery calls: alert",
      },
      facts: [
        {
          fr: "Règle Wazuh de rafale List / Describe / Get, sur CloudTrail. ATT&CK T1580, T1087.004.",
          en: "Wazuh rule on List / Describe / Get bursts, on CloudTrail. ATT&CK T1580, T1087.004.",
        },
      ],
    },
    techniques: [
      { id: "T1580", name: "Cloud Infrastructure Discovery" },
      { id: "T1087.004", name: "Account Discovery: Cloud Account" },
    ],
    answer: {
      fr: "Règle de rafale de découverte : alerte",
      en: "Discovery-burst rule: alert",
    },
    shot: {
      file: "skyloop/wazuh-mitre-coverage",
      alt: {
        fr: "Vue MITRE ATT&CK de Wazuh pendant les tests",
        en: "Wazuh's MITRE ATT&CK view during the tests",
      },
      caption: {
        fr: "Étape 2. La vue ATT&CK de Wazuh pendant les tests : T1580 et T1087.004 y figurent, avec T1078.004. Elle mêle les règles par défaut et les miennes.",
        en: "Step 2. Wazuh's ATT&CK view during the tests: T1580 and T1087.004 are on it, with T1078.004. It mixes the default rules and mine.",
      },
    },
  },
  {
    intruder: {
      say: { fr: "Il tente d'obtenir plus de droits", en: "Tries to get more rights" },
      note: {
        fr: "Une tentative d'élévation de privilèges sur IAM.",
        en: "A privilege escalation attempt on IAM.",
      },
      services: ["aws-iam-permissions"],
    },
    keyState: "flagged",
    defense: {
      kind: "crit",
      marks: ["wazuh"],
      say: { fr: "Alerte critique", en: "Critical alert" },
      facts: [
        {
          fr: "Règle Wazuh d'élévation de privilèges IAM, sur CloudTrail. ATT&CK T1548.",
          en: "Wazuh rule on IAM privilege escalation, on CloudTrail. ATT&CK T1548.",
        },
      ],
    },
    techniques: [{ id: "T1548", name: "Abuse Elevation Control Mechanism" }],
    answer: { fr: "Alerte critique", en: "Critical alert" },
    shot: {
      alt: {
        fr: "Capture de l'alerte critique : à fournir",
        en: "Capture of the critical alert: to supply",
      },
      caption: {
        fr: "Étape 3. Aucune capture de l'alerte critique n'est encore publiée dans le dépôt.",
        en: "Step 3. No capture of the critical alert is published in the repository yet.",
      },
    },
  },
  {
    intruder: {
      say: { fr: "Il réutilise la clé", en: "Uses the key again" },
      note: {
        fr: "Tour de réponse : la réponse automatique est maintenant activée.",
        en: "Response round: the automatic response is now switched on.",
      },
      services: ["aws-sts"],
    },
    keyState: "disabled",
    defense: {
      kind: "act",
      marks: ["aws-eventbridge", "aws-lambda"],
      by: { fr: "EventBridge, Lambda", en: "EventBridge, Lambda" },
      say: {
        fr: "La clé est désactivée automatiquement",
        en: "The key is disabled automatically",
      },
      facts: [
        {
          fr: "EventBridge voit l'appel, une Lambda passe toutes les clés de cet utilisateur à Inactive.",
          en: "EventBridge sees the call, a Lambda sets every key of that user to Inactive.",
        },
      ],
      out: ['"response": "key_quarantine"', '"action": "keys_disabled"'],
    },
    techniques: [{ id: "T1078.004", name: "Valid Accounts: Cloud Accounts" }],
    answer: {
      fr: "EventBridge et Lambda désactivent la clé",
      en: "EventBridge and Lambda disable the key",
    },
    shot: {
      file: "skyloop/response-proof",
      alt: {
        fr: "Terminal côté défense : clé Inactive, ligne de log de la Lambda, appel suivant refusé",
        en: "Defense-side terminal: key Inactive, the Lambda's log line, next call refused",
      },
      caption: {
        fr: "Étape 4. Sur l'utilisateur de test de la réponse : un premier appel passe, la clé devient Inactive, la Lambda écrit sa ligne de log, l'appel suivant est refusé.",
        en: "Step 4. On the response test user: a first call succeeds, the key turns Inactive, the Lambda writes its log line, the next call is refused.",
      },
    },
  },
  {
    intruder: {
      say: { fr: "Appel suivant : refusé", en: "Next call: refused" },
      cmds: ["aws --profile pentest sts get-caller-identity"],
      err: "aws: [ERROR]: An error occurred (InvalidClientTokenId) when calling the GetCallerIdentity operation: The security token included in the request is invalid.",
      services: ["aws-sts"],
    },
    keyState: "disabled",
    defense: {
      kind: "report",
      marks: [],
      by: { fr: "agents IA (API Claude)", en: "AI agents (Claude API)" },
      say: {
        fr: "Un rapport est prêt pour l'analyste",
        en: "A report is ready for the analyst",
      },
      facts: [
        {
          fr: "Les agents IA relient les alertes par clé et par adresse source. Conseil uniquement : l'analyste décide.",
          en: "The AI agents link the alerts by key and source address. Advice only: the analyst decides.",
        },
      ],
    },
    techniques: [],
    answer: {
      fr: "Rapport de tri et de corrélation pour l'analyste",
      en: "Triage and correlation report for the analyst",
    },
    shot: {
      file: "skyloop/ai-correlation",
      alt: {
        fr: "Sortie des agents IA : les alertes de la clé fuitée rattachées à un même rapport",
        en: "Output of the AI agents: the leaked key's alerts attached to one report",
      },
      caption: {
        fr: "Étape 5. Les alertes des règles 100116 et 100117 sont rattachées à un même rapport, parce qu'elles partagent l'utilisateur, la clé et l'adresse source.",
        en: "Step 5. The alerts from rules 100116 and 100117 are attached to one report, because they share the user, the key and the source address.",
      },
    },
  },
];
