import { techniques } from "./coverage";
import { replaySteps } from "./replay";
import type { L } from "./types";

/**
 * The four selected projects, each written as a case file. Facts come from the
 * site's own content files and from each project's README; nothing here is a
 * stand-in unless it is marked `missing`, which the page prints as a labelled
 * placeholder.
 */

export type CaseWeight = "big" | "mid" | "small" | "line";

export interface CaseProof {
  readonly label: L;
  /** An outside page, or... */
  readonly href?: string;
  /** ...the id of one of this case's captures, opened in place. */
  readonly shot?: string;
}

export interface CaseRow {
  readonly move: L;
  readonly techniques: string;
  readonly answer: L;
  /** An alert is navy, the defense acting is light blue. */
  readonly kind: "alert" | "act";
  readonly proof?: CaseProof;
}

export interface CaseTable {
  readonly title: L;
  readonly intro?: L;
  /** Column heads for the two lanes. */
  readonly moveHead: L;
  readonly answerHead: L;
  readonly rows: readonly CaseRow[];
}

export interface DiaBox {
  readonly side: "atk" | "def" | "out";
  /** Keys of `marks` in brands.ts. */
  readonly marks?: readonly string[];
  readonly title: L;
  readonly sub?: L;
}

export interface CaseShot {
  readonly id: string;
  /** Key in evidence.json; absent when the capture is still to supply. */
  readonly file?: string;
  readonly alt: L;
  readonly caption: L;
  readonly wide?: boolean;
  /** Where the live, complete version can be opened. */
  readonly href?: string;
}

export interface CaseFile {
  readonly slug: string;
  readonly title: string;
  /** A long title is set smaller. */
  readonly long?: boolean;
  readonly weight: CaseWeight;
  readonly kind: L;
  readonly line: L;
  readonly facts: readonly { readonly k: L; readonly v: L; readonly side?: "i" | "d" }[];
  readonly problem: L;
  readonly built: L;
  readonly tables: readonly CaseTable[];
  readonly dia: { readonly logs: L; readonly boxes: readonly DiaBox[] };
  readonly shots: readonly CaseShot[];
  readonly shotsNote: L;
  readonly results: readonly L[];
  readonly limits: readonly L[];
  readonly role: L;
  /** True when the role sentence is a placeholder the owner has to complete. */
  readonly roleMissing?: boolean;
  readonly links: readonly { readonly label: L; readonly href: string }[];
  /** Tool names as the content files write them; brands.ts decides mark or text. */
  readonly tools: readonly string[];
  /** The capture shown with the case on the home page. */
  readonly cover: string;
}

export const caseCopy = {
  back: { fr: "Retour à l'accueil", en: "Back to the home page" },
  caseFile: { fr: "Dossier", en: "Case file" },
  problem: { fr: "Le problème", en: "The problem" },
  built: { fr: "Ce que j'ai construit", en: "What I built" },
  path: { fr: "Chemin d'attaque et détections", en: "Attack path and detections" },
  step: { fr: "Étape", en: "Step" },
  attack: { fr: "ATT&CK", en: "ATT&CK" },
  evidenceCol: { fr: "Preuve", en: "Evidence" },
  how: { fr: "Comment ça marche", en: "How it works" },
  howSub: {
    fr: "L'attaque à gauche, les journaux au milieu, la défense à droite.",
    en: "The attack on the left, the logs in the middle, the defense on the right.",
  },
  evidence: { fr: "Preuves", en: "Evidence" },
  results: { fr: "Résultats", en: "Results" },
  limits: { fr: "Limites", en: "Limits" },
  role: { fr: "Mon rôle", en: "My role" },
  links: { fr: "Liens", en: "Links" },
  tools: { fr: "Outils", en: "Tools" },
  open: { fr: "Ouvrir le dossier", en: "Open the case file" },
  enlarge: { fr: "Agrandir", en: "Enlarge" },
  close: { fr: "Fermer", en: "Close" },
  live: { fr: "Version complète en ligne", en: "Complete version online" },
  missing: { fr: "À fournir", en: "To supply" },
  next: { fr: "Dossier suivant", en: "Next case file" },
  repo: { fr: "Dépôt", en: "Repository" },
  walkthrough: { fr: "Guide pas à pas", en: "Walkthrough" },
  notFound: { fr: "Ce dossier n'existe pas.", en: "This case file does not exist." },
};

const SEE_CAPTURE: L = { fr: "Voir la capture", en: "See the capture" };

/** The Replay's five steps, as rows of SkyLoop's first table. */
const leakedKeyRows: readonly CaseRow[] = replaySteps.map((step, index) => ({
  move: step.intruder.say,
  techniques: step.techniques.map((t) => t.id).join(", "),
  answer: step.answer,
  kind: step.defense.kind === "act" || step.defense.kind === "report" ? "act" : "alert",
  proof: { label: SEE_CAPTURE, shot: `step-${index + 1}` },
}));

/** One row per detforge rule: the Sigma rule's title sits between quotes in coverage.ts. */
const QUOTE = '"';
const ruleTitle = (evidence: string): string => evidence.split(QUOTE)[1] ?? evidence;
const detforgeRules = techniques.filter((t) => t.project === "detforge");
const detforgeTitles = [...new Set(detforgeRules.map((t) => ruleTitle(t.evidence.en)))];
const detforgeRows: readonly CaseRow[] = detforgeTitles.map((title) => {
  const hit = detforgeRules.filter((t) => ruleTitle(t.evidence.en) === title);
  const names = hit.map((t) => t.name).join(" · ");
  return {
    move: { fr: names, en: names },
    techniques: hit.map((t) => t.id).join(", "),
    answer: { fr: `Règle Sigma « ${title} »`, en: `Sigma rule "${title}"` },
    kind: "alert",
  };
});

export const cases: readonly CaseFile[] = [
  {
    slug: "skyloop",
    title: "SkyLoop",
    weight: "big",
    kind: { fr: "Purple team cloud sur AWS", en: "Cloud purple team on AWS" },
    line: {
      fr: "Nous avons déployé notre propre application SaaS sur AWS, mon coéquipier l'a attaquée, et j'ai construit la défense qui voit l'attaque, dit qui l'a menée et coupe l'accès à l'attaquant.",
      en: "We deployed our own SaaS app on AWS, my teammate attacked it, and I built the defense that sees the attack, says who did it and cuts the attacker off.",
    },
    facts: [
      {
        k: { fr: "Cadre", en: "Context" },
        v: {
          fr: "Projet de fin d'année (PFA), EMSI Casablanca, en binôme.",
          en: "End-of-year project (PFA), EMSI Casablanca, team of two.",
        },
      },
      {
        k: { fr: "Cible", en: "Target" },
        v: {
          fr: "PacketNest, un SaaS multi-entreprises d'analyse de captures réseau (Django), déployé sur AWS avec Terraform.",
          en: "PacketNest, a multi-tenant SaaS for network capture analysis (Django), deployed on AWS with Terraform.",
        },
      },
      {
        k: { fr: "Attaque", en: "Attack" },
        side: "i",
        v: {
          fr: "Mon coéquipier, à la main, depuis Kali : un pentest de l'application web et un scénario de clé IAM fuitée.",
          en: "My teammate, by hand, from Kali: a pentest of the web app and a leaked IAM key scenario.",
        },
      },
      {
        k: { fr: "Défense", en: "Defense" },
        side: "d",
        v: {
          fr: "Moi : règles Wazuh sur CloudTrail et sur les journaux du serveur, réponse automatique, agents IA.",
          en: "Me: Wazuh rules on CloudTrail and on the server's logs, automatic response, AI agents.",
        },
      },
      {
        k: { fr: "Coût", en: "Cost" },
        v: {
          fr: "Zéro : offre gratuite d'AWS, outils open source, le SOC sur un ordinateur portable.",
          en: "Zero: AWS free plan, open-source tools, the SOC on a laptop.",
        },
      },
    ],
    problem: {
      fr: "Les petites entreprises mettent leurs applications sur AWS sans équipe de sécurité. Dans le cloud, le périmètre n'est plus seulement le réseau, c'est l'identité : une seule clé d'accès fuitée ou un seul rôle trop permissif suffit pour prendre un compte. Une petite équipe peut-elle détecter des attaques cloud réalistes et y répondre automatiquement, sans payer GuardDuty ni un SIEM commercial ?",
      en: "Small companies put their apps on AWS without a security team. In the cloud the perimeter is no longer only the network, it is identity: one leaked access key or one over-privileged role is enough to take over an account. Can a small team detect realistic cloud attacks and respond to them automatically, without paying for GuardDuty or a commercial SIEM?",
    },
    built: {
      fr: "L'application cible et son infrastructure AWS en Terraform. Un SIEM Wazuh qui lit CloudTrail et les journaux du serveur, avec mes règles mappées sur MITRE ATT&CK. Une réponse automatique, EventBridge et Lambda, qui désactive toutes les clés d'un utilisateur surveillé dès son premier appel. Et des agents IA qui écrivent, pour chaque alerte sérieuse, un rapport de tri et de corrélation que l'analyste valide.",
      en: "The target app and its AWS infrastructure in Terraform. A Wazuh SIEM that reads CloudTrail and the server's logs, with my rules mapped to MITRE ATT&CK. An automatic response, EventBridge and Lambda, that disables every key of a watched user on its first call. And AI agents that write, for each serious alert, a triage and correlation report for the analyst to validate.",
    },
    tables: [
      {
        title: { fr: "Scénario B : la clé fuitée", en: "Scenario B: the leaked key" },
        intro: {
          fr: "On suppose qu'une clé d'accès IAM a fuité, par exemple dans un dépôt git, et on regarde ce que la défense voit. C'est l'attaque rejouée sur la page d'accueil. Les étapes 1 à 3 viennent des tours d'attaque, où la réponse automatique était coupée ; les étapes 4 et 5 sont le tour de réponse.",
          en: "We assume an IAM access key leaked, for example in a git repository, and watch what the defense sees. This is the attack replayed on the home page. Steps 1 to 3 come from the attack rounds, when the automatic response was switched off; steps 4 and 5 are the response round.",
        },
        moveHead: { fr: "L'intrus", en: "The intruder" },
        answerHead: { fr: "Ce qui a répondu", en: "What answered" },
        rows: leakedKeyRows,
      },
      {
        title: { fr: "Scénario A : la chaîne web", en: "Scenario A: the web chain" },
        intro: {
          fr: "Un utilisateur authentifié d'une entreprise va jusqu'aux identifiants AWS du serveur.",
          en: "An authenticated user of one company goes all the way to the server's AWS credentials.",
        },
        moveHead: { fr: "L'intrus", en: "The intruder" },
        answerHead: { fr: "Ce qui l'a vu", en: "What caught it" },
        rows: [
          {
            move: {
              fr: "IDOR : il lit les captures d'autres entreprises en changeant l'identifiant dans l'URL",
              en: "IDOR: reads other companies' captures by changing the ID in the URL",
            },
            techniques: "T1190",
            answer: {
              fr: "Règle d'énumération d'identifiants de captures, sur le journal d'accès nginx",
              en: "Capture ID enumeration rule, on the nginx access log",
            },
            kind: "alert",
          },
          {
            move: {
              fr: "SSRF : il fait appeler 127.0.0.1 et d'autres adresses internes par le serveur, via « Importer depuis une URL »",
              en: 'SSRF: makes the server fetch 127.0.0.1 and other internal addresses through "Import from URL"',
            },
            techniques: "T1190",
            answer: {
              fr: "Règle SSRF (import vers une adresse interne), sur le journal de l'application",
              en: "SSRF rule (import to an internal address), on the app log",
            },
            kind: "alert",
          },
          {
            move: {
              fr: "Injection de commande dans le paramètre format de l'export : exécution de code sur le serveur",
              en: "Command injection in the export's format parameter: code execution on the server",
            },
            techniques: "T1190, T1059",
            answer: {
              fr: "Deux règles, une par journal (accès nginx et application), avec l'adresse de l'attaquant",
              en: "Two rules, one per log (nginx access and app), with the attacker's address",
            },
            kind: "alert",
            proof: { label: SEE_CAPTURE, shot: "rce" },
          },
          {
            move: {
              fr: "Depuis cette exécution, la séquence IMDSv2 complète pour lire les identifiants du rôle de l'instance",
              en: "From that code execution, the full IMDSv2 sequence to read the instance role's credentials",
            },
            techniques: "T1552.005",
            answer: {
              fr: "Règle d'injection de commande (l'URL contient 169.254.169.254), sur le journal d'accès nginx",
              en: "Command injection rule (the URL holds 169.254.169.254), on the nginx access log",
            },
            kind: "alert",
          },
          {
            move: {
              fr: "Ces identifiants sont utilisés depuis l'extérieur du serveur",
              en: "Those credentials are used from outside the server",
            },
            techniques: "T1552.005, T1078.004",
            answer: {
              fr: "Règle « rôle d'instance utilisé pour une action que l'application ne fait jamais », sur CloudTrail. Vérifiée avec des événements de test.",
              en: 'Rule "instance role used for something the app never does", on CloudTrail. Checked with test events.',
            },
            kind: "alert",
          },
        ],
      },
    ],
    dia: {
      logs: {
        fr: "CloudTrail · journal nginx · journal de l'application",
        en: "CloudTrail · nginx log · app log",
      },
      boxes: [
        {
          side: "def",
          marks: ["wazuh-light"],
          title: { fr: "Wazuh 4.14", en: "Wazuh 4.14" },
          sub: {
            fr: "Lit CloudTrail depuis S3 et un agent sur le serveur. Mes règles, mappées sur ATT&CK.",
            en: "Reads CloudTrail from S3 and an agent on the server. My rules, mapped to ATT&CK.",
          },
        },
        {
          side: "atk",
          marks: ["kali"],
          title: { fr: "L'intrus, depuis Kali", en: "The intruder, from Kali" },
          sub: {
            fr: "curl, Burp Suite, AWS CLI. À la main, sur notre propre compte uniquement.",
            en: "curl, Burp Suite, AWS CLI. By hand, against our own account only.",
          },
        },
        {
          side: "atk",
          marks: ["aws-ec2", "aws-s3", "aws-iam"],
          title: { fr: "PacketNest sur AWS", en: "PacketNest on AWS" },
          sub: {
            fr: "Une instance EC2 avec un rôle IAM, un bucket S3 privé, Secrets Manager, CloudTrail.",
            en: "An EC2 instance with an IAM role, a private S3 bucket, Secrets Manager, CloudTrail.",
          },
        },
        {
          side: "def",
          marks: ["aws-eventbridge", "aws-lambda"],
          title: { fr: "Réponse automatique", en: "Automatic response" },
          sub: {
            fr: "EventBridge reçoit l'appel tout de suite ; une Lambda désactive toutes les clés de l'utilisateur surveillé et note qui, quelle clé, depuis quelle adresse.",
            en: "EventBridge gets the call right away; a Lambda disables every key of the watched user and logs who, which key and from which address.",
          },
        },
        {
          side: "def",
          title: { fr: "Agents IA (API Claude)", en: "AI agents (Claude API)" },
          sub: {
            fr: "Tri et corrélation : un rapport par alerte sérieuse. Conseil uniquement.",
            en: "Triage and correlation: one report per serious alert. Advice only.",
          },
        },
        {
          side: "out",
          title: { fr: "L'analyste", en: "The analyst" },
          sub: { fr: "Lit le rapport et décide.", en: "Reads the report and decides." },
        },
      ],
    },
    shots: [
      {
        id: "step-1",
        file: "skyloop/detect-leaked-key-cloudtrail",
        wide: true,
        alt: replaySteps[0].shot.alt,
        caption: replaySteps[0].shot.caption,
      },
      {
        id: "step-2",
        file: "skyloop/wazuh-mitre-coverage",
        alt: replaySteps[1].shot.alt,
        caption: replaySteps[1].shot.caption,
      },
      {
        id: "rce",
        file: "skyloop/detect-rce-two-sources",
        alt: {
          fr: "Wazuh : l'injection de commande détectée deux fois, par le journal d'accès et par le journal de l'application",
          en: "Wazuh: the command injection detected twice, by the access log and by the app log",
        },
        caption: {
          fr: "Scénario A. L'exécution de code est vue deux fois : une règle sur le journal de l'application, une sur le journal d'accès nginx.",
          en: "Scenario A. The code execution is seen twice: one rule on the app log, one on the nginx access log.",
        },
      },
      {
        id: "step-3",
        alt: replaySteps[2].shot.alt,
        caption: replaySteps[2].shot.caption,
      },
      {
        id: "step-4",
        file: "skyloop/response-proof",
        alt: replaySteps[3].shot.alt,
        caption: replaySteps[3].shot.caption,
      },
      {
        id: "attacker",
        file: "skyloop/response-attacker-view",
        wide: true,
        alt: {
          fr: "Terminal Kali de l'intrus : son appel suivant est refusé",
          en: "The intruder's Kali terminal: his next call is refused",
        },
        caption: {
          fr: "Étape 5, côté intrus. Sa clé ne fonctionne plus : InvalidClientTokenId.",
          en: "Step 5, the intruder's side. His key no longer works: InvalidClientTokenId.",
        },
      },
      {
        id: "step-5",
        file: "skyloop/ai-correlation",
        wide: true,
        alt: replaySteps[4].shot.alt,
        caption: replaySteps[4].shot.caption,
      },
    ],
    shotsNote: {
      fr: "Captures publiées dans le dépôt SkyLoop. Les identifiants de compte AWS, les adresses IP personnelles et les identifiants de clés d'accès sont masqués.",
      en: "Captures published in the SkyLoop repository. AWS account IDs, home IP addresses and access key IDs are masked.",
    },
    results: [
      {
        fr: "Les deux chaînes d'attaque ont été vues : chaque étape de la chaîne web et du scénario de clé fuitée a déclenché une règle. La dernière étape de la chaîne web a été vérifiée avec des événements de test.",
        en: "Both attack chains were seen: every step of the web chain and of the leaked-key scenario fired a rule. The last step of the web chain was checked with test events.",
      },
      {
        fr: "Au tour de réponse, la clé a été désactivée dès son appel, et l'appel suivant de l'intrus a reçu InvalidClientTokenId.",
        en: "In the response round, the key was disabled as soon as it was used, and the intruder's next call got InvalidClientTokenId.",
      },
      {
        fr: "La réponse par règle ne dépend pas du SIEM : CloudTrail arrive dans S3 avec du retard, EventBridge reçoit l'appel tout de suite.",
        en: "The rule-based response does not wait for the SIEM: CloudTrail reaches S3 late, EventBridge gets the call right away.",
      },
      {
        fr: "Tout tourne à coût nul : offre gratuite d'AWS, outils open source, SOC sur un ordinateur portable.",
        en: "Everything runs at zero cost: AWS free plan, open-source tools, the SOC on a laptop.",
      },
    ],
    limits: [
      {
        fr: "Seuls les agents de tri et de corrélation sont utilisés. Le troisième agent, censé proposer un verdict et une priorité, n'est pas compté comme fiable : l'analyste prend chaque décision.",
        en: "Only the triage and correlation agents are used. The third agent, meant to propose a verdict and a priority, is not counted as reliable: the analyst makes every decision.",
      },
      {
        fr: "Offre gratuite uniquement : GuardDuty et les autres services payants n'ont pas pu être utilisés, ni donc comparés à cette approche.",
        en: "Free plan only: GuardDuty and other paid services could not be used, so they could not be compared with this approach either.",
      },
      {
        fr: "La réponse ne couvre que les clés d'utilisateurs IAM. Isoler l'instance ou révoquer les sessions d'un rôle volé n'est pas encore automatisé.",
        en: "The response only covers IAM user keys. Isolating the instance or revoking a stolen role's sessions is not automated yet.",
      },
      {
        fr: "La couverture se limite aux scénarios que nous avons joués, sur une seule application. Les règles sont écrites pour cet environnement.",
        en: "Coverage is limited to the scenarios we ran, on one app. The rules are written for this environment.",
      },
      {
        fr: "Les garde-fous de l'IA réduisent le risque d'injection de prompt, ils ne le suppriment pas, et la couche IA dépend d'une API externe.",
        en: "The AI guardrails reduce prompt-injection risk, they do not remove it, and the AI layer depends on an external API.",
      },
      {
        fr: "Le Terraform, les règles Wazuh et la Lambda de réponse ne sont pas dans le dépôt public, parce qu'ils contiennent des valeurs propres au compte. La documentation en cite les parties utiles.",
        en: "The Terraform, the Wazuh rules and the response Lambda are not in the public repository, because they hold account-specific values. The docs quote the relevant parts.",
      },
    ],
    role: {
      fr: "En binôme. J'ai pris la défense : l'application, l'infrastructure AWS, le SOC, la détection, la réponse et les agents IA. Mon coéquipier a pris l'attaque : reconnaissance, exploitation, scénarios cloud et rapport de pentest.",
      en: "Team of two. I handled the defense: the app, the AWS infrastructure, the SOC, the detection, the response and the AI agents. My teammate handled the attack: recon, exploitation, the cloud scenarios and the pentest report.",
    },
    links: [
      { label: caseCopy.repo, href: "https://github.com/RedaKarrach/skyloop" },
      {
        label: { fr: "Application cible", en: "Target app" },
        href: "https://github.com/RedaKarrach/packetnest",
      },
    ],
    tools: ["AWS", "Wazuh", "Python", "Claude API"],
    cover: "skyloop/detect-leaked-key-cloudtrail",
  },
  {
    slug: "trailhound",
    title: "TrailHound",
    weight: "mid",
    kind: {
      fr: "Enquête dans les logs AWS CloudTrail, en ligne de commande",
      en: "AWS CloudTrail investigation, on the command line",
    },
    line: {
      fr: "La clé est désactivée. Qu'a fait l'attaquant avec, et que faut-il révoquer d'autre ? À partir de l'identifiant d'une clé fuitée, TrailHound suit toute la piste et écrit un seul rapport.",
      en: "The key is off. What did the attacker do with it, and what else must be revoked? From a leaked key's ID, TrailHound follows the whole trail and writes one report.",
    },
    facts: [
      {
        k: { fr: "Entrée", en: "Input" },
        v: {
          fr: "L'identifiant d'une clé fuitée (jamais le secret), un utilisateur, une adresse IP, ou un dossier de logs CloudTrail.",
          en: "A leaked key's ID (never the secret), a user, an IP address, or a folder of CloudTrail logs.",
        },
      },
      {
        k: { fr: "Attaques", en: "Attacks" },
        side: "i",
        v: {
          fr: "Trois attaques étiquetées, cachées dans une semaine simulée d'activité normale.",
          en: "Three labelled attacks, hidden in a simulated week of normal activity.",
        },
      },
      {
        k: { fr: "Détection", en: "Detection" },
        side: "d",
        v: {
          fr: "36 règles intégrées, mappées sur MITRE ATT&CK. Les règles Sigma CloudTrail sont acceptées.",
          en: "36 built-in rules, mapped to MITRE ATT&CK. Sigma CloudTrail rules are accepted.",
        },
      },
      {
        k: { fr: "Sortie", en: "Output" },
        v: {
          fr: "Un rapport HTML, plus Markdown, JSON et STIX 2.1, avec la liste de tout ce qu'il faut révoquer.",
          en: "One HTML report, plus Markdown, JSON and STIX 2.1, with the list of everything to revoke.",
        },
      },
      {
        k: { fr: "Accès", en: "Access" },
        v: {
          fr: "Hors ligne sur des fichiers de logs, ou en lecture seule sur AWS. Jamais avec la clé enquêtée.",
          en: "Offline on log files, or read-only against AWS. Never with the investigated key.",
        },
      },
    ],
    problem: {
      fr: "Quand une clé fuite, les premières heures passent à lire CloudTrail à la main : quels appels la clé a faits, quels rôles elle a endossés, quelles clés et quels utilisateurs elle a créés, et ce qu'il faut maintenant révoquer.",
      en: "When a key leaks, the first hours go into reading CloudTrail by hand: which calls the key made, which roles it assumed, which keys and users it created, and what now has to be revoked.",
    },
    built: {
      fr: "Un outil en ligne de commande qui part de l'identifiant de la clé et suit la piste tout seul : chaque appel d'API, les rôles endossés, les clés et les utilisateurs créés, de pivot en pivot. Il signale ce qu'il trouve avec des règles mappées sur ATT&CK, puis écrit un rapport unique : chronologie, graphe d'attaque, trouvailles, et une liste de révocation avec la commande AWS CLI de chaque élément.",
      en: "A command-line tool that starts from the key's ID and follows the trail on its own: every API call, the roles assumed, the keys and users created, pivot after pivot. It flags what it finds with rules mapped to ATT&CK, then writes one report: timeline, attack graph, findings, and a revoke list with the AWS CLI command for each item.",
    },
    tables: [
      {
        title: {
          fr: "Trois attaques cachées dans une semaine de logs",
          en: "Three attacks hidden in a week of logs",
        },
        intro: {
          fr: "trailhound simulate écrit une semaine d'activité normale pour une entreprise fictive et y cache trois attaques. Les règles et les techniques ci-dessous sont celles qui se sont réellement déclenchées sur la graine 42.",
          en: "trailhound simulate writes a week of normal activity for a fictional company and hides three attacks in it. The rules and techniques below are what actually fired in the seed-42 run.",
        },
        moveHead: { fr: "L'attaque simulée", en: "The simulated attack" },
        answerHead: { fr: "Les règles déclenchées", en: "Rules fired" },
        rows: [
          {
            move: {
              fr: "Une clé d'utilisateur IAM fuitée, utilisée depuis un serveur Kali : reconnaissance dans 17 régions, clé créée pour un administrateur, rôle admin endossé et piégé, utilisateur caché, bucket de la finance téléchargé puis rendu public, CloudTrail arrêté et supprimé",
              en: "A leaked IAM user key used from a Kali server: recon in 17 regions, a key minted for an admin, an admin role assumed and backdoored, a hidden user, the finance bucket downloaded then made public, CloudTrail stopped and deleted",
            },
            techniques:
              "T1069.003, T1078.004, T1087.004, T1098, T1098.001, T1098.003, T1136.003, T1526, T1530, T1535, T1537, T1562.008, T1580, T1619, T1648",
            answer: {
              fr: "20 règles, de TH-006 à TH-042",
              en: "20 rules, from TH-006 to TH-042",
            },
            kind: "alert",
            proof: {
              label: { fr: "Rapport d'exemple", en: "Sample report" },
              href: "https://redakarrach.github.io/trailhound/report.html",
            },
          },
          {
            move: {
              fr: "Les identifiants du rôle d'une instance EC2 volés par IMDS (SSRF sur une instance en IMDSv1), puis utilisés depuis un serveur hors d'AWS pendant que l'instance continue de s'en servir",
              en: "An EC2 instance role's credentials stolen through IMDS (SSRF on an IMDSv1 instance), then used from a server outside AWS while the instance keeps using them",
            },
            techniques: "T1078.004, T1530, T1552.005, T1555.006",
            answer: {
              fr: "4 règles : TH-030, TH-031, TH-032, TH-033",
              en: "4 rules: TH-030, TH-031, TH-032, TH-033",
            },
            kind: "alert",
          },
          {
            move: {
              fr: "Une connexion root à la console sans MFA, un samedi soir, puis un utilisateur admin avec mot de passe et clé, et un appareil MFA désactivé",
              en: "A root console login without MFA on a Saturday night, then an admin user with a password and a key, and an MFA device switched off",
            },
            techniques: "T1078.004, T1098.001, T1098.003, T1136.003, T1556.006",
            answer: {
              fr: "8 règles : TH-001, TH-002, TH-004, TH-020 à TH-023, TH-026",
              en: "8 rules: TH-001, TH-002, TH-004, TH-020 to TH-023, TH-026",
            },
            kind: "alert",
          },
        ],
      },
    ],
    dia: {
      logs: { fr: "Fichiers de logs CloudTrail", en: "CloudTrail log files" },
      boxes: [
        {
          side: "def",
          marks: ["duckdb"],
          title: { fr: "ingest", en: "ingest" },
          sub: {
            fr: "Événements, identifiants et sessions chargés dans un dossier d'enquête DuckDB.",
            en: "Events, credentials and sessions loaded into a DuckDB case file.",
          },
        },
        {
          side: "atk",
          title: { fr: "La clé fuitée", en: "The leaked key" },
          sub: {
            fr: "Seulement son identifiant (AKIA…), jamais le secret.",
            en: "Only its ID (AKIA…), never the secret.",
          },
        },
        {
          side: "atk",
          marks: ["aws-cloudtrail"],
          title: { fr: "Ce que l'attaquant a fait", en: "What the attacker did" },
          sub: {
            fr: "Appels d'API, rôles endossés, clés et utilisateurs créés, journalisation coupée.",
            en: "API calls, roles assumed, keys and users created, logging switched off.",
          },
        },
        {
          side: "def",
          title: { fr: "hunt", en: "hunt" },
          sub: {
            fr: "36 règles et les règles Sigma, plus la détection des trous dans les logs.",
            en: "36 rules and Sigma rules, plus detection of gaps in the logs.",
          },
        },
        {
          side: "def",
          title: { fr: "investigate", en: "investigate" },
          sub: {
            fr: "Des règles de pivot suivent chaque nouvelle clé, chaque utilisateur et chaque session de rôle, avec un niveau de confiance.",
            en: "Pivot rules follow every new key, user and role session, each with a confidence.",
          },
        },
        {
          side: "out",
          title: { fr: "Le rapport", en: "The report" },
          sub: {
            fr: "Chronologie, graphe d'attaque, trouvailles, liste de révocation.",
            en: "Timeline, attack graph, findings, revoke list.",
          },
        },
      ],
    },
    shots: [
      {
        id: "terminal",
        file: "demos/trailhound-still",
        alt: {
          fr: "Terminal : trailhound investigate sur la clé d'exemple, avec la piste, les trouvailles et la liste de révocation",
          en: "Terminal: trailhound investigate on the example key, with the trail, the findings and the revoke list",
        },
        caption: {
          fr: "investigate remonte la piste, les trouvailles et la liste de révocation. Image fixe de l'enregistrement du dépôt.",
          en: "investigate prints the trail, the findings and the revoke list. A still from the repository's recording.",
        },
        href: "https://redakarrach.github.io/trailhound/",
      },
      {
        id: "report",
        file: "demos/trailhound-report-still",
        alt: {
          fr: "Le rapport HTML de TrailHound sur l'incident simulé",
          en: "TrailHound's HTML report on the simulated incident",
        },
        caption: {
          fr: "Le rapport : résumé, kill chain, chronologie, graphe d'attaque et liste de révocation. L'exemple complet est en ligne.",
          en: "The report: summary, kill chain, timeline, attack graph and revoke list. The complete sample is online.",
        },
        href: "https://redakarrach.github.io/trailhound/report.html",
      },
    ],
    shotsNote: {
      fr: "Vraies sorties de l'outil, sur des données simulées : l'entreprise, les personnes et les clés sont fictives, et la clé fuitée est la clé d'exemple de la documentation AWS.",
      en: "Real output from the tool, on simulated data: the company, the people and the keys are fictional, and the leaked key is the example key from AWS's documentation.",
    },
    results: [
      {
        fr: "Chaque technique ATT&CK attendue est détectée, pour chaque scénario, sur trois graines du simulateur.",
        en: "Every expected ATT&CK technique is detected, for every scenario, on three seeds of the simulator.",
      },
      {
        fr: "Le pivot retrouve chaque clé, chaque utilisateur et chaque session de rôle créés par l'attaquant dans la vérité terrain du simulateur.",
        en: "The pivot finds every key, user and role session the attacker created in the simulator's ground truth.",
      },
      {
        fr: "Dans une botte de 1 084 177 événements, 278 des 281 événements de l'attaquant sont couverts par une trouvaille.",
        en: "In a haystack of 1,084,177 events, 278 of the attacker's 281 events are covered by a finding.",
      },
      {
        fr: "La même semaine sans attaque produit 9 trouvailles, dont 1 élevée, toutes sur des sosies bénins placés exprès.",
        en: "The same week without attacks produces 9 findings, 1 of them high, all from benign look-alikes planted on purpose.",
      },
      {
        fr: "119 tests, 98 % de couverture de lignes, mypy --strict propre. La CI rejoue tout sur Python 3.12 et 3.13 à chaque push.",
        en: "119 tests, 98% line coverage, mypy --strict clean. CI runs it all on Python 3.12 and 3.13 on every push.",
      },
    ],
    limits: [
      {
        fr: "Les données de démonstration sont synthétiques. La qualité de détection est mesurée contre un simulateur écrit par l'auteur des règles : cela ne prouve ni la précision ni le rappel sur de vraies attaques.",
        en: "The demo data is synthetic. Detection quality is measured against a simulator written by the author of the rules: that does not prove real-world precision or recall.",
      },
      {
        fr: "L'activité sur les objets S3 n'est visible que si les data events étaient activés sur le trail.",
        en: "S3 object-level activity is only visible if data events were enabled on the trail.",
      },
      {
        fr: "Couverture étroite : 36 règles sur IAM, STS, S3, CloudTrail, les identifiants EC2 et Lambda. Rien encore pour ECS, EKS, SageMaker, Bedrock, SES, Organizations ou les attaques entre comptes.",
        en: "Narrow coverage: 36 rules on IAM, STS, S3, CloudTrail, EC2 credentials and Lambda. Nothing yet for ECS, EKS, SageMaker, Bedrock, SES, Organizations or cross-account attacks.",
      },
      {
        fr: "Le mode en direct n'a été testé qu'avec des réponses AWS simulées, pas sur un vrai compte.",
        en: "Live mode has only been tested with stubbed AWS responses, not against a real account.",
      },
    ],
    role: {
      fr: "J'ai écrit l'outil, ses règles, le simulateur qui les met à l'épreuve, les tests et le rapport.",
      en: "I wrote the tool, its rules, the simulator that tests them, the tests and the report.",
    },
    links: [
      { label: caseCopy.repo, href: "https://github.com/RedaKarrach/trailhound" },
      {
        label: { fr: "Démo en ligne", en: "Live demo" },
        href: "https://redakarrach.github.io/trailhound/",
      },
      {
        label: { fr: "Rapport d'exemple", en: "Sample report" },
        href: "https://redakarrach.github.io/trailhound/report.html",
      },
    ],
    tools: ["Python", "DuckDB", "CloudTrail", "Sigma", "STIX 2.1"],
    cover: "demos/trailhound-report-still",
  },
  {
    slug: "soc-lab",
    title: "Distributed SOC lab",
    long: true,
    weight: "small",
    kind: { fr: "SIEM, SOAR et gestion de cas", en: "SIEM, SOAR and case management" },
    line: {
      fr: "Wazuh, Shuffle, Cortex et TheHive sur deux machines. Un test Atomic Red Team de persistance par cron part de la machine cible et finit en cas TheHive classifié, sans intervention humaine.",
      en: "Wazuh, Shuffle, Cortex and TheHive across two machines. An Atomic Red Team cron persistence test goes from the endpoint to a classified TheHive case without anyone touching it.",
    },
    facts: [
      {
        k: { fr: "Cadre", en: "Context" },
        v: {
          fr: "Projet académique en équipe avec Mohamed Reda Radouani, EMSI Casablanca, 2025–2026.",
          en: "Academic team project with Mohamed Reda Radouani, EMSI Casablanca, 2025–2026.",
        },
      },
      {
        k: { fr: "Machines", en: "Hosts" },
        v: {
          fr: "PC A (16 Go) : Wazuh et Shuffle. PC B (8 Go) : TheHive, Cassandra, Elasticsearch et Cortex. Docker Compose, réseau local dédié.",
          en: "PC A (16 GB): Wazuh and Shuffle. PC B (8 GB): TheHive, Cassandra, Elasticsearch and Cortex. Docker Compose, dedicated LAN.",
        },
      },
      {
        k: { fr: "Attaque", en: "Attack" },
        side: "i",
        v: {
          fr: "Tests Atomic Red Team, sur une machine victime jetable avec snapshot.",
          en: "Atomic Red Team tests, on a snapshotted, disposable victim machine.",
        },
      },
      {
        k: { fr: "Défense", en: "Defense" },
        side: "d",
        v: {
          fr: "Règles Wazuh personnalisées, un playbook Shuffle, des analyseurs Cortex, des cas TheHive.",
          en: "Custom Wazuh rules, a Shuffle playbook, Cortex analyzers, TheHive cases.",
        },
      },
      {
        k: { fr: "Surveillé", en: "Watched" },
        v: {
          fr: "Ubuntu Server, Windows 11 et un poste Linux, avec des agents Wazuh.",
          en: "Ubuntu Server, Windows 11 and a Linux workstation, with Wazuh agents.",
        },
      },
    ],
    problem: {
      fr: "Dans un SOC, une alerte n'est que le début : quelqu'un doit encore l'enrichir avec des sources de renseignement, décider si elle est malveillante et ouvrir un dossier d'incident. Ce lab pose une question simple : tout ce chemin peut-il tourner seul, sur des outils open source et deux ordinateurs d'étudiants ?",
      en: "In a SOC, an alert is only the start: someone still has to enrich it with threat intelligence, decide whether it is malicious and open an incident case. This lab asks one plain question: can that whole path run on its own, on open-source tools and two student computers?",
    },
    built: {
      fr: "L'équivalent d'une salle de surveillance de sécurité, sur deux ordinateurs. Des agents remontent ce qui se passe sur les machines, les règles Wazuh repèrent les comportements suspects, puis un playbook Shuffle extrait l'élément observable, l'enrichit avec Cortex, décide s'il est malveillant et ouvre un cas TheHive pour l'analyste. Toute la chaîne a été vérifiée en simulant de vraies attaques.",
      en: "The equivalent of a security monitoring room, on two computers. Agents report what happens on the machines, Wazuh rules spot suspicious behaviour, then a Shuffle playbook extracts the observable, enriches it with Cortex, decides whether it is malicious and opens a TheHive case for the analyst. The whole chain was verified by simulating real attacks.",
    },
    tables: [
      {
        title: {
          fr: "Trois techniques jouées avec Atomic Red Team",
          en: "Three techniques run with Atomic Red Team",
        },
        moveHead: { fr: "La technique jouée", en: "The technique run" },
        answerHead: { fr: "Jusqu'où la chaîne est allée", en: "How far the chain went" },
        rows: [
          {
            move: {
              fr: "Persistance par cron : le test écrase la crontab de l'utilisateur",
              en: "Cron persistence: the test overwrites the user's crontab",
            },
            techniques: "T1053.003",
            answer: {
              fr: "Chaîne complète : alerte Wazuh, playbook Shuffle, cas TheHive #3, tagué T1053.003 et classé TLP:AMBER",
              en: "Full chain: Wazuh alert, Shuffle playbook, TheHive case #3, tagged T1053.003 and classified TLP:AMBER",
            },
            kind: "act",
            proof: { label: SEE_CAPTURE, shot: "case" },
          },
          {
            move: {
              fr: "Création d'un service systemd",
              en: "A systemd service is created",
            },
            techniques: "T1543.002",
            answer: {
              fr: "Alerte Wazuh reçue et traitée par le playbook",
              en: "Wazuh alert received and processed by the playbook",
            },
            kind: "alert",
            proof: { label: SEE_CAPTURE, shot: "execution" },
          },
          {
            move: {
              fr: "Extraction d'identifiants du système (Mimikatz)",
              en: "OS credential dumping (Mimikatz)",
            },
            techniques: "T1003",
            answer: {
              fr: "Alerte « Mimikatz Usage Detected » reçue dans TheHive",
              en: 'Alert "Mimikatz Usage Detected" received in TheHive',
            },
            kind: "alert",
            proof: { label: SEE_CAPTURE, shot: "alerts" },
          },
        ],
      },
    ],
    dia: {
      logs: { fr: "Agents Wazuh", en: "Wazuh agents" },
      boxes: [
        {
          side: "def",
          marks: ["wazuh-light"],
          title: { fr: "Wazuh", en: "Wazuh" },
          sub: {
            fr: "Règles personnalisées, chacune avec une sévérité et un identifiant de technique ATT&CK.",
            en: "Custom rules, each with a severity and an ATT&CK technique ID.",
          },
        },
        {
          side: "atk",
          title: { fr: "Atomic Red Team", en: "Atomic Red Team" },
          sub: {
            fr: "Des techniques d'attaquant rejouées, une par une.",
            en: "Attacker techniques replayed, one at a time.",
          },
        },
        {
          side: "atk",
          title: { fr: "Les machines surveillées", en: "The watched machines" },
          sub: {
            fr: "Ubuntu Server, Windows 11, un poste Linux.",
            en: "Ubuntu Server, Windows 11, a Linux workstation.",
          },
        },
        {
          side: "def",
          marks: ["shuffle"],
          title: { fr: "Playbook Shuffle", en: "Shuffle playbook" },
          sub: {
            fr: "Reçoit l'alerte par webhook, extrait l'élément observable, décide.",
            en: "Gets the alert by webhook, extracts the observable, decides.",
          },
        },
        {
          side: "def",
          marks: ["cortex"],
          title: { fr: "Enrichissement", en: "Enrichment" },
          sub: {
            fr: "Adresse IP par AbuseIPDB, empreinte de fichier par MalwareBazaar, URL ou domaine par URLhaus.",
            en: "IP address through AbuseIPDB, file hash through MalwareBazaar, URL or domain through URLhaus.",
          },
        },
        {
          side: "out",
          marks: ["thehive-light"],
          title: { fr: "Un cas pour l'analyste", en: "A case for the analyst" },
          sub: {
            fr: "Tags ATT&CK, TLP:AMBER / PAP:AMBER, analyste notifié.",
            en: "ATT&CK tags, TLP:AMBER / PAP:AMBER, analyst notified.",
          },
        },
      ],
    },
    shots: [
      {
        id: "chain",
        file: "soc-lab/17-attack-chain-1600",
        wide: true,
        alt: { fr: "La chaîne d'attaque validée", en: "The validated attack chain" },
        caption: {
          fr: "La chaîne validée, du test Atomic Red Team au cas TheHive.",
          en: "The validated chain, from the Atomic Red Team test to the TheHive case.",
        },
      },
      {
        id: "playbook",
        file: "soc-lab/04-shuffle-playbook-overview-1600",
        alt: { fr: "Vue d'ensemble du playbook Shuffle", en: "Shuffle playbook overview" },
        caption: {
          fr: "Le playbook Shuffle : extraction, enrichissement, verdict, cas.",
          en: "The Shuffle playbook: extract, enrich, verdict, case.",
        },
      },
      {
        id: "execution",
        file: "soc-lab/08-shuffle-execution-t1543-1600",
        alt: { fr: "Exécution du playbook pour T1543", en: "Playbook execution for T1543" },
        caption: {
          fr: "T1543.002 : l'alerte est traitée par le playbook.",
          en: "T1543.002: the alert is processed by the playbook.",
        },
      },
      {
        id: "cortex",
        file: "soc-lab/14-cortex-urlhaus-report-1600",
        alt: { fr: "Rapport Cortex URLhaus", en: "Cortex URLhaus report" },
        caption: {
          fr: "Cortex : le rapport de l'analyseur URLhaus.",
          en: "Cortex: the URLhaus analyzer's report.",
        },
      },
      {
        id: "alerts",
        file: "soc-lab/09-thehive-alerts-1600",
        alt: { fr: "Alertes TheHive", en: "TheHive alerts" },
        caption: {
          fr: "Les alertes reçues dans TheHive.",
          en: "The alerts received in TheHive.",
        },
      },
      {
        id: "case",
        file: "soc-lab/11-thehive-case-t1053-1600",
        alt: {
          fr: "Cas TheHive créé automatiquement pour T1053.003",
          en: "TheHive case created automatically for T1053.003",
        },
        caption: {
          fr: "T1053.003 : le cas TheHive #3, créé automatiquement.",
          en: "T1053.003: TheHive case #3, created automatically.",
        },
      },
    ],
    shotsNote: {
      fr: "Captures du lab, prises pendant les tests.",
      en: "Captures of the lab, taken during the tests.",
    },
    results: [
      {
        fr: "Une technique validée de bout en bout, du test à un cas classifié, sans intervention humaine ; deux autres jusqu'au playbook ou jusqu'à TheHive.",
        en: "One technique validated end to end, from the test to a classified case, without anyone touching it; two more as far as the playbook or TheHive.",
      },
      {
        fr: "Trois machines surveillées en temps réel : Ubuntu Server, Windows 11 et un poste Linux.",
        en: "Three machines monitored in real time: Ubuntu Server, Windows 11 and a Linux workstation.",
      },
      {
        fr: "Une alerte bénigne est seulement journalisée ; une alerte malveillante devient un cas, avec ses tags ATT&CK et sa classification.",
        en: "A benign alert is only logged; a malicious one becomes a case, with its ATT&CK tags and its classification.",
      },
    ],
    limits: [
      {
        fr: "Un seul réseau physique : en production il faudrait des VLAN, de la haute disponibilité et un gestionnaire de secrets.",
        en: "Single physical LAN: production would need VLANs, high availability and a secrets manager.",
      },
      {
        fr: "Détection uniquement à base de règles : une technique nouvelle ou furtive demanderait de la détection comportementale.",
        en: "Rule-based detection only: an evasive or novel technique would need behavioural detection.",
      },
      {
        fr: "Couverture ATT&CK volontairement étroite, validée en profondeur.",
        en: "Deliberately narrow ATT&CK coverage, validated in depth.",
      },
    ],
    role: {
      fr: "Projet à deux avec Mohamed Reda Radouani. Chacun avait la charge d'une moitié de la chaîne ; laquelle était la mienne n'est pas écrit dans le contenu du site.",
      en: "Two-person project with Mohamed Reda Radouani. Each of us owned one half of the chain; which half was mine is not written in the site's content.",
    },
    roleMissing: true,
    links: [{ label: caseCopy.repo, href: "https://github.com/RedaKarrach/distributed-soc-lab" }],
    tools: ["Wazuh", "Shuffle", "TheHive", "Cortex"],
    cover: "soc-lab/11-thehive-case-t1053-640",
  },
  {
    slug: "detforge",
    title: "detforge",
    weight: "line",
    kind: {
      fr: "Tests unitaires et CI pour des règles de détection Sigma",
      en: "Unit tests and CI for Sigma detection rules",
    },
    line: {
      fr: "Et si les règles de détection étaient testées comme du code ? detforge exécute chaque règle Sigma contre des événements qui doivent la déclencher, des quasi-faux positifs qui ne doivent pas, et une base d'événements bénins, dans la CI.",
      en: "What if detection rules were tested like code? detforge runs every Sigma rule against events that must match, near misses that must not, and a shared benign baseline, in CI.",
    },
    facts: [
      {
        k: { fr: "Règles", en: "Rules" },
        v: {
          fr: "10 règles Sigma pour Windows, livrées comme contenu d'exemple. L'intérêt du dépôt est le banc de test autour.",
          en: "10 Sigma rules for Windows, shipped as example content. The point of the repository is the harness around them.",
        },
      },
      {
        k: { fr: "Attaque", en: "Attack" },
        side: "i",
        v: {
          fr: "Par règle : au moins deux événements d'attaque qu'elle doit attraper.",
          en: "Per rule: at least two attack events it must catch.",
        },
      },
      {
        k: { fr: "Défense", en: "Defense" },
        side: "d",
        v: {
          fr: "Par règle : au moins deux quasi-faux positifs qu'elle doit laisser passer, plus une base bénigne commune.",
          en: "Per rule: at least two near misses it must let through, plus a shared benign baseline.",
        },
      },
      {
        k: { fr: "Sortie", en: "Output" },
        v: {
          fr: "Requêtes Splunk SPL et Elastic Lucene, couche ATT&CK Navigator, rapport Markdown.",
          en: "Splunk SPL and Elastic Lucene queries, an ATT&CK Navigator layer, a Markdown report.",
        },
      },
    ],
    problem: {
      fr: "Une règle Sigma peut cesser d'attraper l'attaque pour laquelle elle a été écrite, ou se mettre à attraper l'activité normale d'un administrateur, après une modification d'une ligne. Dans un dépôt de règles ordinaire, rien ne le remarque.",
      en: "A Sigma rule can stop matching the attack it was written for, or start matching normal admin activity, after a one-line edit. In a typical rules repository, nothing notices.",
    },
    built: {
      fr: "Un banc de test qui traite une règle comme du code. Chaque règle est livrée avec des événements qu'elle doit attraper, des événements qu'elle ne doit pas attraper, et un jeu commun d'événements bénins qu'aucune règle ne doit attraper. Un push qui casse l'un de ces points fait échouer le build, avec l'événement exact qui a été manqué ou attrapé à tort.",
      en: "A harness that treats a rule like code. Every rule ships with events it must match, events it must not match, and a shared set of benign events no rule may match. A push that breaks any of that fails the build, with the exact event that was missed or wrongly matched.",
    },
    tables: [
      {
        title: {
          fr: "Les dix règles, et la technique que chacune attrape",
          en: "The ten rules, and the technique each one catches",
        },
        moveHead: { fr: "Ce que fait l'attaquant", en: "What the attacker does" },
        answerHead: { fr: "La règle, testée en CI", en: "The rule, tested in CI" },
        rows: detforgeRows,
      },
    ],
    dia: {
      logs: {
        fr: "Événements Sysmon et Windows Security",
        en: "Sysmon and Windows Security events",
      },
      boxes: [
        {
          side: "def",
          title: { fr: "detforge lint", en: "detforge lint" },
          sub: {
            fr: "Les validateurs pySigma, plus les conventions du projet : nommage, tags ATT&CK, événements de test présents.",
            en: "The pySigma validators, plus project conventions: naming, ATT&CK tags, test events present.",
          },
        },
        {
          side: "atk",
          title: { fr: "Événements d'attaque", en: "Attack events" },
          sub: {
            fr: "tp.jsonl : ce que la règle doit attraper.",
            en: "tp.jsonl: what the rule must match.",
          },
        },
        {
          side: "atk",
          title: { fr: "Quasi-faux positifs", en: "Near misses" },
          sub: {
            fr: "tn.jsonl : des sosies bénins que la règle doit laisser passer.",
            en: "tn.jsonl: benign look-alikes the rule must let through.",
          },
        },
        {
          side: "def",
          title: { fr: "detforge test", en: "detforge test" },
          sub: {
            fr: "Chaque règle contre ses événements et contre la base bénigne, dans SQLite.",
            en: "Every rule against its events and the benign baseline, in SQLite.",
          },
        },
        {
          side: "def",
          marks: ["github"],
          title: { fr: "À chaque push", en: "On every push" },
          sub: {
            fr: "Une action GitHub lance lint et test ; une règle cassée fait échouer le build.",
            en: "A GitHub Action runs lint and test; a broken rule fails the build.",
          },
        },
        {
          side: "out",
          title: { fr: "Prêt pour le SIEM", en: "Ready for the SIEM" },
          sub: {
            fr: "Requêtes Splunk et Elastic, couverture ATT&CK, rapport.",
            en: "Splunk and Elastic queries, ATT&CK coverage, report.",
          },
        },
      ],
    },
    shots: [
      {
        id: "terminal",
        file: "demos/detforge-still",
        alt: {
          fr: "Terminal : detforge test sur les règles Sigma",
          en: "Terminal: detforge test on the Sigma rules",
        },
        caption: {
          fr: "detforge test : deux règles passent, une règle simplifiée échoue sur ses quasi-faux positifs, le correctif repasse. Image fixe de l'enregistrement du dépôt.",
          en: "detforge test: two rules pass, a simplified rule fails against its near-miss events, the fix passes again. A still from the repository's recording.",
        },
        href: "https://redakarrach.github.io/detforge/",
      },
    ],
    shotsNote: {
      fr: "Vraie sortie de l'outil, sur ses propres événements de test.",
      en: "Real output from the tool, on its own test events.",
    },
    results: [
      {
        fr: "À chaque push : lint, tests, conversion pour Splunk et Elastic, couche de couverture ATT&CK et rapport Markdown dans le résumé du job.",
        en: "On every push: lint, tests, conversion for Splunk and Elastic, an ATT&CK coverage layer and a Markdown report in the job summary.",
      },
      {
        fr: "Les dépendances sont figées dans uv.lock : la machine du développeur et la CI testent avec les mêmes versions.",
        en: "Dependencies are pinned in uv.lock: the developer's machine and CI test against the same versions.",
      },
      {
        fr: "Utilisable sur un autre dépôt de règles, comme action GitHub.",
        en: "Usable on another rules repository, as a GitHub Action.",
      },
    ],
    limits: [
      {
        fr: "Les événements de test sont synthétiques. Ils prouvent la logique de la règle, pas que les noms et les valeurs des champs sont ceux qu'une configuration Sysmon donnée écrit.",
        en: "The test events are synthetic. They prove the rule's logic, not that field names and values match what a given Sysmon configuration writes.",
      },
      {
        fr: "Seules les règles à un événement sont testées. Les règles de corrélation sont hors périmètre.",
        en: "Only single-event rules are tested. Correlation rules are out of scope.",
      },
      {
        fr: "SQLite teste la logique avec les noms de champs de la règle, pas les correspondances de champs des requêtes Splunk ou Elastic : celles-ci restent à relire dans le SIEM cible.",
        en: "SQLite tests the logic with the rule's own field names, not the field mappings of the Splunk or Elastic queries: those still need review in the target SIEM.",
      },
    ],
    role: {
      fr: "J'ai écrit le banc de test, les dix règles et leurs événements de test.",
      en: "I wrote the harness, the ten rules and their test events.",
    },
    links: [
      { label: caseCopy.repo, href: "https://github.com/RedaKarrach/detforge" },
      { label: caseCopy.walkthrough, href: "https://redakarrach.github.io/detforge/" },
    ],
    tools: ["Python", "pySigma", "GitHub Actions"],
    cover: "demos/detforge-still",
  },
];

export function findCase(slug: string): CaseFile | undefined {
  return cases.find((c) => c.slug === slug);
}
