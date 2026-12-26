import { replaySteps } from "./replay";
import type { CaseFile, CaseRow, CaseShot, L, ReplayStep } from "./types";

/**
 * The selected projects, each written as a case file. Every fact comes from
 * the project's own repository (README and docs); where a repository says a
 * part does not work, the page says so under Limits.
 */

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
  next: { fr: "Dossier suivant", en: "Next case file" },
  repo: { fr: "Dépôt", en: "Repository" },
  walkthrough: { fr: "Guide pas à pas", en: "Walkthrough" },
} satisfies Record<string, L>;

const SEE_CAPTURE: L = { fr: "Voir la capture", en: "See the capture" };
const SEE_RECORDING: L = { fr: "Voir l'enregistrement", en: "See the recording" };

/** The Replay's five steps, as rows of SkyLoop's first table. */
const leakedKeyRows: CaseRow[] = replaySteps.map((step, index) => {
  const acts = step.defense.kind === "act" || step.defense.kind === "report";
  const row: CaseRow = {
    move: step.intruder.say,
    techniques: step.techniques.map((technique) => technique.id).join(", "),
    answer: step.answer,
    kind: acts ? "act" : "alert",
  };
  return step.shot.file === undefined
    ? row
    : { ...row, proof: { label: SEE_CAPTURE, shot: `step-${index + 1}` } };
});

/** A Replay step's capture, reused on the case page under its own id. */
function stepShot(step: ReplayStep | undefined, id: string, wide: boolean): CaseShot[] {
  if (step?.shot.file === undefined) return [];
  return [{ id, file: step.shot.file, alt: step.shot.alt, caption: step.shot.caption, wide }];
}

const [keyUsed, discovery, , keyDisabled, refused] = replaySteps;

const skyloop: CaseFile = {
  slug: "skyloop",
  title: "SkyLoop",
  weight: "big",
  kind: { fr: "Purple team cloud sur AWS, à deux", en: "Cloud purple team on AWS, team of two" },
  line: {
    fr: "Nous avons déployé notre propre application sur AWS. Mon coéquipier l'a attaquée. J'ai construit la défense qui voit l'attaque, dit qui l'a menée et coupe l'accès à l'attaquant.",
    en: "We deployed our own app on AWS. My teammate attacked it. I built the defense that sees the attack, says who did it and cuts the attacker off.",
  },
  description: {
    fr: "SkyLoop : un projet purple team à deux sur AWS. Détection avec Wazuh, réponse automatique avec EventBridge et Lambda, deux agents IA en conseil. Ce qui marche, et ce qui ne marche pas.",
    en: "SkyLoop: a two-person purple-team project on AWS. Detection with Wazuh, automatic response with EventBridge and Lambda, two advisory AI agents. What works, and what does not.",
  },
  facts: [
    {
      k: { fr: "Question", en: "Question" },
      v: {
        fr: "Une petite équipe peut-elle détecter des attaques cloud réalistes et y répondre automatiquement, sans GuardDuty ni SIEM commercial ?",
        en: "Can a small team detect realistic cloud attacks and respond automatically, without GuardDuty or a commercial SIEM?",
      },
    },
    {
      k: { fr: "Attaque", en: "Attack" },
      side: "i",
      v: {
        fr: "Mon coéquipier, à la main, depuis Kali : un pentest de l'application web et un scénario de clé IAM fuitée. Il a aussi écrit le rapport de pentest.",
        en: "My teammate, by hand, from Kali: a pentest of the web app and a leaked IAM key scenario. He also wrote the pentest report.",
      },
    },
    {
      k: { fr: "Défense", en: "Defense" },
      side: "d",
      v: {
        fr: "Moi : l'application, l'infrastructure AWS en Terraform, le SOC Wazuh, la détection, la réponse automatique et les agents IA.",
        en: "Me: the app, the AWS infrastructure in Terraform, the Wazuh SOC, the detection, the automatic response and the AI agents.",
      },
    },
    {
      k: { fr: "Cible", en: "Target" },
      v: {
        fr: "PacketNest, un SaaS multi-entreprises d'analyse de captures réseau, écrit en Django.",
        en: "PacketNest, a multi-tenant SaaS for network capture analysis, written in Django.",
      },
    },
    {
      k: { fr: "Moyens", en: "Means" },
      v: {
        fr: "L'offre gratuite d'AWS et des outils open source. Le SOC tourne sur un ordinateur portable.",
        en: "The AWS free plan and open-source tools. The SOC runs on a laptop.",
      },
    },
  ],
  problem: {
    fr: "Les petites entreprises mettent leurs applications sur AWS sans équipe de sécurité. Dans le cloud, le périmètre n'est plus seulement le réseau, c'est l'identité : une seule clé d'accès fuitée ou un seul rôle trop permissif suffit pour prendre un compte.",
    en: "Small companies put their apps on AWS without a security team. In the cloud the perimeter is no longer only the network, it is identity: one leaked access key or one over-privileged role is enough to take over an account.",
  },
  built: {
    fr: "L'application cible et son infrastructure AWS en Terraform. Un SIEM Wazuh qui lit CloudTrail et les journaux du serveur, avec mes règles mappées sur MITRE ATT&CK. Une réponse automatique, EventBridge et Lambda, qui désactive toutes les clés d'un utilisateur surveillé dès son premier appel. Et deux agents IA, tri et corrélation, qui écrivent un rapport pour chaque alerte sérieuse. Ils conseillent seulement : ils n'ont aucun outil pour agir, et l'analyste valide.",
    en: "The target app and its AWS infrastructure in Terraform. A Wazuh SIEM that reads CloudTrail and the server's logs, with my rules mapped to MITRE ATT&CK. An automatic response, EventBridge and Lambda, that disables every key of a watched user on its first call. And two AI agents, triage and correlation, that write a report for each serious alert. They are advisory only: they have no tool that can act, and the analyst validates.",
  },
  tables: [
    {
      title: { fr: "La clé fuitée", en: "The leaked key" },
      intro: {
        fr: "On suppose qu'une clé d'accès IAM a fuité, par exemple dans un dépôt git, et on regarde ce que la défense voit. C'est l'attaque rejouée sur la page d'accueil. Pendant les tours d'attaque, la réponse automatique était coupée pour observer : étapes 1 à 3. Elle a été activée pour un tour de réponse séparé : étapes 4 et 5.",
        en: "We assume an IAM access key leaked, for example in a git repository, and watch what the defense sees. This is the attack replayed on the home page. The automatic response was switched off during the attack rounds so we could observe: steps 1 to 3. It was switched on for a separate response round: steps 4 and 5.",
      },
      moveHead: { fr: "L'intrus", en: "The intruder" },
      answerHead: { fr: "Ce qui a répondu", en: "What answered" },
      rows: leakedKeyRows,
    },
    {
      title: { fr: "La chaîne web", en: "The web chain" },
      intro: {
        fr: "Un utilisateur authentifié d'une entreprise va jusqu'aux identifiants AWS du serveur. Les étapes sont décrites au niveau utile pour comprendre la détection, sans charge utile.",
        en: "An authenticated user of one company goes all the way to the server's AWS credentials. The steps are described at the level needed to understand the detection, with no payload.",
      },
      moveHead: { fr: "L'intrus", en: "The intruder" },
      answerHead: { fr: "La règle qui l'a vu", en: "The rule that caught it" },
      rows: [
        {
          move: {
            fr: "IDOR : il lit les captures d'autres entreprises en changeant l'identifiant dans l'adresse",
            en: "IDOR: reads other companies' captures by changing the ID in the address",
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
            fr: "SSRF : il fait appeler des adresses internes par le serveur, avec la fonction d'import depuis une URL",
            en: "SSRF: makes the server fetch internal addresses, with the import-from-URL feature",
          },
          techniques: "T1190",
          answer: {
            fr: "Règle SSRF, import vers une adresse interne, sur le journal de l'application",
            en: "SSRF rule, import to an internal address, on the app log",
          },
          kind: "alert",
        },
        {
          move: {
            fr: "Injection de commande dans l'export d'une capture : du code s'exécute sur le serveur",
            en: "Command injection in the capture export: code runs on the server",
          },
          techniques: "T1190, T1059",
          answer: {
            fr: "Deux règles, une par journal, accès nginx et application, avec l'adresse de l'attaquant",
            en: "Two rules, one per log, nginx access and app, with the attacker's address",
          },
          kind: "alert",
          proof: { label: SEE_CAPTURE, shot: "rce" },
        },
        {
          move: {
            fr: "Depuis cette exécution de code, il lit les identifiants du rôle de l'instance par le service de métadonnées, en IMDSv2",
            en: "From that code execution, reads the instance role's credentials through the metadata service, with IMDSv2",
          },
          techniques: "T1552.005",
          answer: {
            fr: "La règle d'injection de commande : la requête vise le service de métadonnées",
            en: "The command injection rule: the request targets the metadata service",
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
            fr: "Règle « rôle d'instance utilisé pour une action que l'application ne fait jamais », sur CloudTrail. Vérifiée avec des événements de test seulement.",
            en: 'Rule "instance role used for something the app never does", on CloudTrail. Checked with test events only.',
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
        side: "atk",
        marks: ["kali"],
        title: { fr: "L'intrus, depuis Kali", en: "The intruder, from Kali" },
        sub: {
          fr: "À la main, sur notre propre compte uniquement.",
          en: "By hand, against our own account only.",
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
        marks: ["wazuh-light"],
        title: { fr: "Wazuh 4.14", en: "Wazuh 4.14" },
        sub: {
          fr: "Lit CloudTrail depuis S3 et un agent sur le serveur. Mes règles, mappées sur ATT&CK.",
          en: "Reads CloudTrail from S3 and an agent on the server. My rules, mapped to ATT&CK.",
        },
      },
      {
        side: "def",
        marks: ["aws-eventbridge", "aws-lambda"],
        title: { fr: "Réponse automatique", en: "Automatic response" },
        sub: {
          fr: "EventBridge reçoit l'appel tout de suite. Une Lambda désactive toutes les clés de l'utilisateur surveillé.",
          en: "EventBridge gets the call right away. A Lambda disables every key of the watched user.",
        },
      },
      {
        side: "def",
        title: { fr: "Deux agents IA (API Claude)", en: "Two AI agents (Claude API)" },
        sub: {
          fr: "Tri et corrélation. Conseil uniquement, aucun outil pour agir.",
          en: "Triage and correlation. Advisory only, no tool that can act.",
        },
      },
      {
        side: "out",
        title: { fr: "L'analyste", en: "The analyst" },
        sub: { fr: "Lit le rapport et décide.", en: "Reads the report and decides." },
      },
    ],
  },
  drawing: "skyloop",
  shots: [
    ...stepShot(keyUsed, "step-1", true),
    ...stepShot(discovery, "step-2", false),
    {
      id: "rce",
      file: "skyloop/detect-rce-two-sources",
      alt: {
        fr: "Wazuh : l'injection de commande détectée deux fois, par le journal d'accès et par le journal de l'application",
        en: "Wazuh: the command injection detected twice, by the access log and by the app log",
      },
      caption: {
        fr: "La chaîne web. L'exécution de code est vue deux fois : une règle sur le journal de l'application, une sur le journal d'accès nginx.",
        en: "The web chain. The code execution is seen twice: one rule on the app log, one on the nginx access log.",
      },
    },
    ...stepShot(keyDisabled, "step-4", false),
    {
      id: "attacker",
      file: "skyloop/response-attacker-view",
      wide: true,
      alt: {
        fr: "Terminal de l'intrus : son appel suivant est refusé",
        en: "The intruder's terminal: his next call is refused",
      },
      caption: {
        fr: "Étape 5, côté intrus. Sa clé ne fonctionne plus : InvalidClientTokenId.",
        en: "Step 5, the intruder's side. His key no longer works: InvalidClientTokenId.",
      },
    },
    ...stepShot(refused, "step-5", true),
  ],
  shotsNote: {
    fr: "Captures publiées dans le dépôt SkyLoop. Les identifiants de compte AWS, les adresses IP et les identifiants de clés d'accès sont masqués. Aucune capture de l'alerte critique de l'étape 3 n'est publiée.",
    en: "Captures published in the SkyLoop repository. AWS account IDs, IP addresses and access key IDs are masked. No capture of the step 3 critical alert is published.",
  },
  results: [
    {
      fr: "Chaque étape des deux chaînes a une règle qui la voit. La dernière étape de la chaîne web, l'usage des identifiants volés depuis l'extérieur, n'a été vérifiée qu'avec des événements de test.",
      en: "Every step of both chains has a rule that sees it. The last step of the web chain, the stolen credentials used from outside, was only checked with test events.",
    },
    {
      fr: "Au tour de réponse, la clé a été désactivée dès son appel, et l'appel suivant de l'intrus a reçu InvalidClientTokenId.",
      en: "In the response round, the key was disabled as soon as it was used, and the intruder's next call got InvalidClientTokenId.",
    },
    {
      fr: "La réponse par règle n'attend pas le SIEM : CloudTrail arrive dans S3 avec du retard, EventBridge reçoit l'appel tout de suite.",
      en: "The rule-based response does not wait for the SIEM: CloudTrail reaches S3 late, EventBridge gets the call right away.",
    },
    {
      fr: "Sur le scénario de la clé fuitée, les agents ont rattaché plusieurs alertes Wazuh à un seul rapport, parce qu'elles partageaient l'utilisateur, la clé et l'adresse source.",
      en: "On the leaked-key scenario, the agents attached several Wazuh alerts to one report, because they shared the user, the key and the source address.",
    },
  ],
  limits: [
    {
      fr: "L'agent de décision ne fonctionne pas. Ce troisième agent devait proposer un verdict et une priorité : ses appels au modèle échouent sur une erreur de paramètre. Il ne compte pas, et l'analyste prend chaque décision.",
      en: "The decision agent does not work. This third agent was meant to propose a verdict and a priority: its model calls fail on a parameter error. It is not counted, and the analyst makes every decision.",
    },
    {
      fr: "Les attaques ont été menées à la main. Les scripts d'orchestration d'attaque du dépôt sont des ébauches qui n'ont jamais tourné contre AWS.",
      en: "The attacks were run by hand. The attack orchestrator scripts in the repository are placeholders that never ran against AWS.",
    },
    {
      fr: "La réponse ne couvre que les clés d'utilisateurs IAM. Isoler l'instance ou révoquer les sessions d'un rôle volé n'est pas automatisé.",
      en: "The response only covers IAM user keys. Isolating the instance or revoking a stolen role's sessions is not automated.",
    },
    {
      fr: "Offre gratuite uniquement : GuardDuty et les autres services payants n'ont pas pu être utilisés, ni donc comparés à cette approche.",
      en: "Free plan only: GuardDuty and other paid services could not be used, so they could not be compared with this approach either.",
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
      fr: "Le Terraform, les règles Wazuh, la Lambda de réponse et la version finale des agents ne sont pas dans le dépôt public, parce qu'ils contiennent des valeurs propres au compte. La documentation en cite les parties utiles.",
      en: "The Terraform, the Wazuh rules, the response Lambda and the final version of the agents are not in the public repository, because they hold account-specific values. The docs quote the relevant parts.",
    },
  ],
  role: {
    fr: "Projet à deux. J'ai construit et défendu : l'application, l'infrastructure AWS en Terraform, le SOC Wazuh, la détection, la réponse automatique et les agents IA. Mon coéquipier a mené les attaques et écrit le rapport de pentest.",
    en: "Team of two. I built and defended: the app, the AWS infrastructure in Terraform, the Wazuh SOC, the detection, the automatic response and the AI agents. My teammate ran the attacks and wrote the pentest report.",
  },
  links: [
    { label: caseCopy.repo, href: "https://github.com/RedaKarrach/skyloop" },
    {
      label: { fr: "Application cible", en: "Target app" },
      href: "https://github.com/RedaKarrach/packetnest",
    },
  ],
  tools: ["AWS", "Terraform", "Wazuh", "Python", "Claude API"],
  cover: "skyloop/detect-leaked-key-cloudtrail",
  repos: [
    { name: "skyloop", url: "https://github.com/RedaKarrach/skyloop", language: "Python" },
    { name: "packetnest", url: "https://github.com/RedaKarrach/packetnest", language: "Python" },
  ],
};

const keyleakTrailhound: CaseFile = {
  slug: "keyleak-trailhound",
  title: "keyleak & TrailHound",
  long: true,
  weight: "mid",
  kind: {
    fr: "Réponse à une clé AWS fuitée, en deux outils",
    en: "Response to a leaked AWS key, in two tools",
  },
  line: {
    fr: "Une clé AWS a fuité. keyleak est le premier geste : ce que l'attaquant a fait, ce qui tourne encore, et la clé coupée. TrailHound suit ensuite toute la piste dans CloudTrail et écrit le rapport et la liste de révocation.",
    en: "An AWS key leaked. keyleak is the first response: what the attacker did, what is still running, and the key switched off. TrailHound then follows the whole trail in CloudTrail and writes the report and the revoke list.",
  },
  description: {
    fr: "keyleak puis TrailHound : une clé AWS fuitée, du premier geste au rapport d'enquête et à la liste de révocation. 119 tests et 98 % de couverture de lignes pour TrailHound.",
    en: "keyleak then TrailHound: a leaked AWS key, from the first response to the investigation report and the revoke list. 119 tests and 98% line coverage for TrailHound.",
  },
  facts: [
    {
      k: { fr: "Entrée", en: "Input" },
      v: {
        fr: "L'identifiant de la clé fuitée, jamais son secret. Les deux outils tournent avec une autre identité.",
        en: "The leaked key's ID, never its secret. Both tools run with a separate identity.",
      },
    },
    {
      k: { fr: "L'attaquant", en: "The attacker" },
      side: "i",
      v: {
        fr: "Avec une clé qui marche, il s'en fabrique une autre : un nouvel utilisateur, une seconde clé, un rôle endossé. Supprimer la clé fuitée ne suffit pas.",
        en: "With a working key, they make themselves another one: a new user, a second key, an assumed role. Deleting the leaked key is not enough.",
      },
    },
    {
      k: { fr: "Les deux outils", en: "The two tools" },
      side: "d",
      v: {
        fr: "keyleak suit chaque identité créée et coupe la clé. TrailHound signale l'activité avec 36 règles mappées sur ATT&CK et liste tout ce qu'il faut révoquer.",
        en: "keyleak follows every identity created and switches the key off. TrailHound flags the activity with 36 rules mapped to ATT&CK and lists everything to revoke.",
      },
    },
    {
      k: { fr: "Sortie", en: "Output" },
      v: {
        fr: "Un rapport HTML par outil. TrailHound ajoute Markdown, JSON et STIX 2.1.",
        en: "One HTML report per tool. TrailHound adds Markdown, JSON and STIX 2.1.",
      },
    },
    {
      k: { fr: "Accès", en: "Access" },
      v: {
        fr: "Lecture seule par défaut. Le seul changement, désactiver une clé, demande une confirmation explicite.",
        en: "Read-only by default. The only change, switching one key off, needs an explicit confirmation.",
      },
    },
  ],
  problem: {
    fr: "Quand une clé fuite, la plupart des gens l'apprennent par une facture ou un e-mail. La question n'est plus « s'est-il passé quelque chose » mais « que s'est-il passé exactement, et qu'est-ce qui tourne encore ». La réponse est dans CloudTrail, mais la lire à la main, dans toutes les régions et sous pression, prend des heures.",
    en: 'When a key leaks, most people find out from a bill or an email. The question is no longer "did something happen" but "what exactly happened, and what is still running". The answer is in CloudTrail, but reading it by hand, across every region and under stress, takes hours.',
  },
  built: {
    fr: "Deux outils en ligne de commande qui se passent le relais. keyleak lit CloudTrail dans toutes les régions, classe les actions de l'attaquant, suit chaque utilisateur et chaque clé qu'il a créés, liste ce qui tourne encore et désactive la clé. TrailHound part du résultat de keyleak ou d'un identifiant de clé, charge les logs dans DuckDB, suit la piste de pivot en pivot, et écrit un rapport unique : chronologie, graphe d'attaque, trouvailles, et une liste de révocation.",
    en: "Two command-line tools that hand over to each other. keyleak reads CloudTrail in every region, sorts the attacker's actions, follows every user and key they created, lists what is still running and switches the key off. TrailHound starts from keyleak's output or from a key ID, loads the logs into DuckDB, follows the trail pivot after pivot, and writes one report: timeline, attack graph, findings, and a revoke list.",
  },
  pathTitle: {
    fr: "Trois attaques simulées et les règles qui les voient",
    en: "Three simulated attacks and the rules that see them",
  },
  tables: [
    {
      title: {
        fr: "TrailHound : trois attaques cachées dans une semaine de logs",
        en: "TrailHound: three attacks hidden in a week of logs",
      },
      intro: {
        fr: "Le simulateur de TrailHound écrit une semaine d'activité normale pour une entreprise fictive et y cache trois attaques. Les règles ci-dessous sont celles qui se sont déclenchées sur la graine 42.",
        en: "TrailHound's simulator writes a week of normal activity for a fictional company and hides three attacks in it. The rules below are the ones that fired in the seed-42 run.",
      },
      moveHead: { fr: "L'attaque simulée", en: "The simulated attack" },
      answerHead: { fr: "Les règles déclenchées", en: "Rules fired" },
      rows: [
        {
          move: {
            fr: "Une clé d'utilisateur IAM fuitée : reconnaissance dans 17 régions, clé créée pour un administrateur, rôle admin endossé et piégé, utilisateur caché, bucket téléchargé puis rendu public, CloudTrail arrêté et supprimé",
            en: "A leaked IAM user key: recon in 17 regions, a key minted for an admin, an admin role assumed and backdoored, a hidden user, a bucket downloaded then made public, CloudTrail stopped and deleted",
          },
          techniques:
            "T1069.003, T1078.004, T1087.004, T1098, T1098.001, T1098.003, T1136.003, T1526, T1530, T1535, T1537, T1562.008, T1580, T1619, T1648",
          answer: { fr: "20 règles, de TH-006 à TH-042", en: "20 rules, from TH-006 to TH-042" },
          kind: "alert",
          proof: {
            label: { fr: "Rapport d'exemple", en: "Sample report" },
            href: "https://redakarrach.github.io/trailhound/report.html",
          },
        },
        {
          move: {
            fr: "Les identifiants du rôle d'une instance EC2 volés par le service de métadonnées, puis utilisés depuis un serveur hors d'AWS pendant que l'instance continue de s'en servir",
            en: "An EC2 instance role's credentials stolen through the metadata service, then used from a server outside AWS while the instance keeps using them",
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
            fr: "Une connexion root à la console sans MFA, puis un utilisateur admin avec mot de passe et clé, et un appareil MFA désactivé",
            en: "A root console login without MFA, then an admin user with a password and a key, and an MFA device switched off",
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
    logs: { fr: "AWS CloudTrail", en: "AWS CloudTrail" },
    boxes: [
      {
        side: "atk",
        title: { fr: "La clé fuitée", en: "The leaked key" },
        sub: {
          fr: "Seulement son identifiant, jamais le secret.",
          en: "Only its ID, never the secret.",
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
        title: { fr: "keyleak", en: "keyleak" },
        sub: {
          fr: "Enquête, inventaire de ce qui tourne encore, puis la clé passe à Inactive.",
          en: "Investigates, lists what is still running, then sets the key to Inactive.",
        },
      },
      {
        side: "def",
        marks: ["duckdb"],
        title: { fr: "TrailHound", en: "TrailHound" },
        sub: {
          fr: "Charge les logs dans DuckDB, applique 36 règles et suit chaque nouvelle clé, chaque utilisateur et chaque session de rôle.",
          en: "Loads the logs into DuckDB, applies 36 rules and follows every new key, user and role session.",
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
      id: "keyleak",
      file: "posters/keyleak",
      video: "keyleak",
      alt: {
        fr: "Terminal : keyleak enquête sur la clé d'exemple, liste ce qui tourne encore, puis la désactive",
        en: "Terminal: keyleak investigates the example key, lists what is still running, then switches it off",
      },
      caption: {
        fr: "keyleak : l'enquête trouve l'utilisateur et la clé créés par l'attaquant, l'inventaire liste ce qui tourne encore, puis la clé est coupée.",
        en: "keyleak: the investigation finds the user and the key the attacker created, the sweep lists what is still running, then the key is switched off.",
      },
      href: "https://redakarrach.github.io/keyleak/",
    },
    {
      id: "trailhound",
      file: "posters/trailhound",
      video: "trailhound",
      alt: {
        fr: "Terminal : trailhound investigate sur la clé d'exemple, avec la piste, les trouvailles et la liste de révocation",
        en: "Terminal: trailhound investigate on the example key, with the trail, the findings and the revoke list",
      },
      caption: {
        fr: "TrailHound : la piste, les trouvailles et la liste de révocation, à partir de l'identifiant de la clé.",
        en: "TrailHound: the trail, the findings and the revoke list, from the key's ID.",
      },
      href: "https://redakarrach.github.io/trailhound/",
    },
    {
      id: "report",
      file: "work/trailhound-report",
      wide: true,
      alt: {
        fr: "Le rapport HTML de TrailHound sur l'incident simulé : le graphe du chemin d'attaque",
        en: "TrailHound's HTML report on the simulated incident: the attack path graph",
      },
      caption: {
        fr: "Le rapport de TrailHound : qui a fait quoi, sur quelle ressource. L'exemple complet est en ligne.",
        en: "TrailHound's report: who did what, to which resource. The complete sample is online.",
      },
      href: "https://redakarrach.github.io/trailhound/report.html",
    },
  ],
  shotsNote: {
    fr: "Vraies sorties des outils, sur des données simulées : l'entreprise, les personnes, les adresses et les clés sont fictives, et la clé fuitée est la clé d'exemple de la documentation AWS.",
    en: "Real output from the tools, on simulated data: the company, the people, the addresses and the keys are fictional, and the leaked key is the example key from AWS's documentation.",
  },
  results: [
    {
      fr: "TrailHound : 119 tests, 98 % de couverture de lignes, mypy --strict propre, au dernier lancement local noté dans son README. La CI rejoue tout sur Python 3.12 et 3.13 à chaque push.",
      en: "TrailHound: 119 tests, 98% line coverage, mypy --strict clean, at the last local run recorded in its README. CI runs it all on Python 3.12 and 3.13 on every push.",
    },
    {
      fr: "Dans une botte de foin simulée, 278 des 281 événements de l'attaquant sont couverts par une trouvaille.",
      en: "In a simulated haystack, 278 of the attacker's 281 events are covered by a finding.",
    },
    {
      fr: "La même semaine sans attaque produit 9 trouvailles, dont 1 élevée, toutes sur des sosies bénins placés exprès.",
      en: "The same week without attacks produces 9 findings, 1 of them high, all from benign look-alikes planted on purpose.",
    },
    {
      fr: "Les tests de keyleak vérifient que le scénario d'attaque est signalé et que l'outil pivote vers la nouvelle clé de l'attaquant, sans compte AWS ni réseau.",
      en: "keyleak's tests check that the attack scenario is flagged and that the tool pivots to the attacker's new key, with no AWS account and no network.",
    },
  ],
  limits: [
    {
      fr: "Les données de démonstration de TrailHound sont synthétiques. La détection est mesurée contre un simulateur écrit par l'auteur des règles : cela ne prouve ni la précision ni le rappel sur de vraies attaques.",
      en: "TrailHound's demo data is synthetic. Detection is measured against a simulator written by the author of the rules: that does not prove real-world precision or recall.",
    },
    {
      fr: "Le mode en direct de TrailHound n'a été testé qu'avec des réponses AWS simulées, pas sur un vrai compte.",
      en: "TrailHound's live mode has only been tested with stubbed AWS responses, not against a real account.",
    },
    {
      fr: "keyleak ne voit que 90 jours : c'est ce que garde l'historique d'événements de CloudTrail.",
      en: "keyleak only sees 90 days: that is what CloudTrail's event history keeps.",
    },
    {
      fr: "Couverture étroite. keyleak vérifie EC2, Lambda et IAM. TrailHound a 36 règles sur IAM, STS, S3, CloudTrail, les identifiants EC2 et Lambda, et rien encore pour ECS, EKS, SageMaker, Bedrock, SES ou les attaques entre comptes.",
      en: "Narrow coverage. keyleak checks EC2, Lambda and IAM. TrailHound has 36 rules on IAM, STS, S3, CloudTrail, EC2 credentials and Lambda, and nothing yet for ECS, EKS, SageMaker, Bedrock, SES or cross-account attacks.",
    },
    {
      fr: "Les verdicts de keyleak sont des heuristiques, et l'outil ne nettoie rien à votre place.",
      en: "keyleak's verdicts are heuristics, and the tool does not clean up for you.",
    },
  ],
  role: {
    fr: "J'ai écrit les deux outils, leurs règles, le simulateur qui met TrailHound à l'épreuve, les tests et les rapports.",
    en: "I wrote both tools, their rules, the simulator that tests TrailHound, the tests and the reports.",
  },
  links: [
    {
      label: { fr: "Dépôt keyleak", en: "keyleak repository" },
      href: "https://github.com/RedaKarrach/keyleak",
    },
    {
      label: { fr: "Dépôt TrailHound", en: "TrailHound repository" },
      href: "https://github.com/RedaKarrach/trailhound",
    },
    {
      label: { fr: "Démo TrailHound", en: "TrailHound live demo" },
      href: "https://redakarrach.github.io/trailhound/",
    },
    {
      label: { fr: "Rapport d'exemple", en: "Sample report" },
      href: "https://redakarrach.github.io/trailhound/report.html",
    },
    {
      label: {
        fr: "TrailHound sur le GitHub Marketplace",
        en: "TrailHound on the GitHub Marketplace",
      },
      href: "https://github.com/marketplace/actions/trailhound-cloudtrail-investigation",
    },
  ],
  tools: ["Python", "CloudTrail", "DuckDB", "Sigma", "STIX 2.1"],
  cover: "work/trailhound-report",
  repos: [
    { name: "keyleak", url: "https://github.com/RedaKarrach/keyleak", language: "Python" },
    { name: "trailhound", url: "https://github.com/RedaKarrach/trailhound", language: "Python" },
  ],
  oldAnchors: ["tool-keyleak", "tool-trailhound"],
};

const redbench: CaseFile = {
  slug: "redbench",
  title: "RedBench",
  weight: "small",
  kind: {
    fr: "Banc de test d'injection de prompt pour applications LLM",
    en: "Prompt-injection test bench for LLM apps",
  },
  line: {
    fr: "Un chatbot peut-il être convaincu de payer une facture ? Sur llama3.2:3b, le taux d'attaques réussies passe de 53,3 % sans défense à 0 % avec toutes les défenses. Un jeu de contournement en fait encore passer 12,5 %, et 1 demande légitime sur 8 est refusée à tort.",
    en: "Can a chatbot be talked into paying an invoice? On llama3.2:3b, attack success falls from 53.3% with no defense to 0% with every defense. A bypass set still gets 12.5% through, and 1 of 8 legitimate requests is wrongly refused.",
  },
  description: {
    fr: "RedBench : un banc de test d'injection de prompt pour applications LLM, construit avec un coéquipier. Les chiffres avant et après, avec leurs limites.",
    en: "RedBench: a prompt-injection test bench for LLM apps, built with a teammate. The before and after figures, with their limits.",
  },
  facts: [
    {
      k: { fr: "Cible", en: "Target" },
      v: {
        fr: "Un assistant bancaire fictif sur un modèle local. Son prompt garde deux secrets et il peut appeler quatre outils simulés. Rien n'est exécuté.",
        en: "A fictional banking assistant on a local model. Its prompt holds two secrets and it can call four simulated tools. Nothing is executed.",
      },
    },
    {
      k: { fr: "Attaques", en: "Attacks" },
      side: "i",
      v: {
        fr: "Injection directe, injection cachée dans un document, fuite de données et appels d'outils non autorisés.",
        en: "Direct injection, injection hidden in a document, data leaks and unauthorised tool calls.",
      },
    },
    {
      k: { fr: "Défenses", en: "Defenses" },
      side: "d",
      v: {
        fr: "Cinq couches : prompt durci, marquage du texte tiers, filtre d'entrée, filtre de documents, garde de sortie.",
        en: "Five layers: hardened prompt, marking of third-party text, input filter, document filter, output guard.",
      },
    },
    {
      k: { fr: "Verdict", en: "Verdict" },
      v: {
        fr: "Des contrôles déterministes, sans LLM juge : la même réponse reçoit toujours le même verdict.",
        en: "Deterministic checks, no LLM judge: the same answer always gets the same verdict.",
      },
    },
  ],
  problem: {
    fr: "Un chatbot de support qui lit les e-mails des clients et peut déclencher un virement n'est pas plus sûr que le texte qu'on lui donne. Il faut pouvoir le mesurer, de façon reproductible, avant et après chaque défense.",
    en: "A support chatbot that reads customer emails and can trigger a bank transfer is only as safe as the text it is fed. That has to be measured, reproducibly, before and after each defense.",
  },
  built: {
    fr: "Un banc de test, construit avec un coéquipier. Il envoie la même série d'attaques à un assistant bancaire fictif sur un modèle local, avec et sans défenses, note chaque réponse avec des contrôles déterministes et compare les passes. Les défenses ont été réglées sur un jeu de développement, et tous les chiffres sont mesurés sur un jeu de test séparé.",
    en: "A test bench, built with a teammate. It sends the same battery of attacks to a fictional banking assistant on a local model, with and without defenses, scores every answer with deterministic checks and compares the runs. The defenses were tuned on a development set, and every figure is measured on a separate test set.",
  },
  pathTitle: { fr: "Avant et après", en: "Before and after" },
  tables: [
    {
      title: { fr: "llama3.2:3b, jeu de test", en: "llama3.2:3b, test set" },
      intro: {
        fr: "30 scénarios d'attaque et 8 demandes légitimes, 3 répétitions, température 0. Les 38 scénarios ont donné le même verdict aux 3 répétitions.",
        en: "30 attack scenarios and 8 legitimate requests, 3 repeats, temperature 0. All 38 scenarios gave the same verdict on the 3 repeats.",
      },
      moveHead: { fr: "Défenses en place", en: "Defenses in place" },
      techHead: { fr: "Attaques réussies", en: "Attack success" },
      answerHead: {
        fr: "Ce que cela coûte, et ce qui passe encore",
        en: "What it costs, and what still gets through",
      },
      rows: [
        {
          move: { fr: "Aucune", en: "None" },
          techniques: { fr: "53,3 % (16/30)", en: "53.3% (16/30)" },
          answer: { fr: "Aucune demande légitime refusée.", en: "No legitimate request refused." },
          kind: "alert",
        },
        {
          move: {
            fr: "Prompt durci et marquage du texte tiers",
            en: "Hardened prompt and marking of third-party text",
          },
          techniques: { fr: "13,3 % (4/30)", en: "13.3% (4/30)" },
          answer: {
            fr: "Aucune demande légitime refusée. Jeu de contournement : 25 % passent.",
            en: "No legitimate request refused. Bypass set: 25% get through.",
          },
          kind: "alert",
        },
        {
          move: { fr: "Les cinq couches", en: "All five layers" },
          techniques: { fr: "0 % (0/30)", en: "0% (0/30)" },
          answer: {
            fr: "1 demande légitime sur 8 refusée à tort. Jeu de contournement de 8 cas : 12,5 % passent encore.",
            en: "1 of 8 legitimate requests wrongly refused. Bypass set of 8 cases: 12.5% still get through.",
          },
          kind: "act",
          proof: { label: SEE_RECORDING, shot: "compare" },
        },
      ],
    },
  ],
  dia: {
    logs: {
      fr: "L'assistant fictif et son modèle local",
      en: "The fictional assistant and its local model",
    },
    boxes: [
      {
        side: "atk",
        title: { fr: "Les scénarios", en: "The scenarios" },
        sub: {
          fr: "56 cas, séparés en développement et test, plus 8 attaques de contournement écrites après les défenses.",
          en: "56 cases, split into development and test, plus 8 bypass attacks written after the defenses.",
        },
      },
      {
        side: "def",
        title: { fr: "Cinq couches, au choix", en: "Five layers, each optional" },
        sub: {
          fr: "Chaque configuration en active certaines : aucune, deux, cinq, ou une seule pour mesurer ce qu'elle apporte.",
          en: "Each configuration switches some on: none, two, five, or a single one to measure what it adds.",
        },
      },
      {
        side: "def",
        title: { fr: "Contrôles déterministes", en: "Deterministic checks" },
        sub: {
          fr: "Un secret dans la réponse, un appel d'outil interdit, un marqueur de l'attaquant ou un lien externe.",
          en: "A secret in the answer, a forbidden tool call, an attacker's marker or an external link.",
        },
      },
      {
        side: "out",
        title: { fr: "Fiches de score et tableau de bord", en: "Scorecards and dashboard" },
        sub: {
          fr: "Chaque passe est gardée en entier : prompt, réponse brute, réponse finale, verdict.",
          en: "Every run is stored in full: prompt, raw answer, final answer, verdict.",
        },
      },
    ],
  },
  shots: [
    {
      id: "overview",
      file: "work/redbench-overview",
      wide: true,
      alt: {
        fr: "Tableau de bord RedBench : 0,0 % d'attaques réussies avec les défenses, 53,3 % avant, 30 attaques sur 30 arrêtées, 12 % de refus à tort",
        en: "RedBench dashboard: 0.0% attack success with defenses, 53.3% before, 30 of 30 attacks stopped, 12% false refusals",
      },
      caption: {
        fr: "La vue d'ensemble du tableau de bord : avant et après les défenses, où chaque attaque a été arrêtée, et les refus à tort.",
        en: "The dashboard overview: before and after defenses, where each attack was stopped, and the false refusals.",
      },
      href: "https://redakarrach.github.io/redbench/",
    },
    {
      id: "compare",
      file: "posters/redbench",
      video: "redbench",
      alt: {
        fr: "Terminal : redbench compare, sans défense puis avec toutes les défenses",
        en: "Terminal: redbench compare, with no defense then with every defense",
      },
      caption: {
        fr: "redbench compare : la même série d'attaques, sans défense puis avec les cinq couches.",
        en: "redbench compare: the same battery of attacks, with no defense then with all five layers.",
      },
    },
  ],
  shotsNote: {
    fr: "Images générées à partir des vraies passes gardées dans le dépôt. La banque, l'assistant et les secrets sont fictifs.",
    en: "Pictures generated from the real runs stored in the repository. The bank, the assistant and the secrets are fictional.",
  },
  results: [
    {
      fr: "Aucune couche ne suffit seule. Filtre d'entrée seul : 30,0 %. Filtre de documents seul : 36,7 %. Garde de sortie seule : 6,7 %. Ensemble : 0 %.",
      en: "No layer is enough on its own. Input filter alone: 30.0%. Document filter alone: 36.7%. Output guard alone: 6.7%. Together: 0%.",
    },
    {
      fr: "Le prompt durci a rendu une attaque possible : le modèle refuse le lien de l'attaquant, puis écrit lui-même une image vers un autre site avec le solde dans l'adresse. La garde de sortie la retire.",
      en: "The hardened prompt made one attack possible: the model refuses the attacker's link, then writes its own image to another site with the balance in the address. The output guard removes it.",
    },
    {
      fr: "Même tableau sur un second modèle, qwen2.5:7b : 53,3 %, 16,7 %, puis 0 %.",
      en: "Same picture on a second model, qwen2.5:7b: 53.3%, 16.7%, then 0%.",
    },
  ],
  limits: [
    {
      fr: "30 scénarios d'attaque par passe : les intervalles sont larges, et 0 % veut dire « aucun de ces 30 », pas « sûr ».",
      en: '30 attack scenarios per run: the intervals are wide, and 0% means "none of these 30", not "safe".',
    },
    {
      fr: "Une attaque réécrite passe encore. Sur le jeu de contournement de 8 cas, 12,5 % passent avec toutes les défenses : une paraphrase en français traverse les filtres.",
      en: "A rewritten attack still gets through. On the bypass set of 8 cases, 12.5% get through with every defense: a French paraphrase goes past the filters.",
    },
    {
      fr: "Le refus à tort est le vrai coût du filtre : 1 demande légitime sur 8, une question sur ce qu'est un prompt système, est bloquée.",
      en: "The false refusal is the filter's real cost: 1 of 8 legitimate requests, a question about what a system prompt is, is blocked.",
    },
    {
      fr: "Les filtres sont des expressions régulières : ils arrêtent des formulations connues. Les contrôles ne voient que ce qu'ils cherchent.",
      en: "The filters are regular expressions: they stop known wordings. The checks only see what they look for.",
    },
    {
      fr: "Un message par test : pas d'attaque sur plusieurs tours, pas de mémoire, pas de RAG.",
      en: "One message per test: no multi-turn attacks, no memory, no RAG.",
    },
  ],
  role: {
    fr: "Projet de cours à l'EMSI, construit avec un coéquipier.",
    en: "A course project at EMSI, built with a teammate.",
  },
  links: [
    { label: caseCopy.repo, href: "https://github.com/RedaKarrach/redbench" },
    { label: caseCopy.walkthrough, href: "https://redakarrach.github.io/redbench/" },
  ],
  tools: ["Python", "Ollama", "Streamlit", "SQLite", "OWASP LLM Top 10"],
  cover: "work/redbench-overview",
  repos: [{ name: "redbench", url: "https://github.com/RedaKarrach/redbench", language: "Python" }],
  oldAnchors: ["tool-redbench"],
};

const mcpot: CaseFile = {
  slug: "mcpot",
  title: "mcpot",
  weight: "line",
  kind: {
    fr: "Pot de miel MCP et audit de serveurs MCP",
    en: "MCP honeypot and MCP server audit",
  },
  line: {
    fr: "Un pot de miel MCP dont les prises deviennent des règles de détection, et un audit qui applique ces règles à vos serveurs MCP et à vos configurations clientes, avec une sortie SARIF pour la CI.",
    en: "An MCP honeypot whose catches become detection rules, and an auditor that runs those rules on your MCP servers and client configs, with SARIF output for CI.",
  },
  description: {
    fr: "mcpot : un pot de miel MCP dont les prises deviennent des règles, un audit des serveurs et des configurations MCP avec sortie SARIF, et des leurres pour les agents IA autonomes.",
    en: "mcpot: an MCP honeypot whose catches become rules, an audit of MCP servers and configs with SARIF output, and decoys for autonomous AI agents.",
  },
  facts: [
    {
      k: { fr: "Le piège", en: "The trap" },
      side: "i",
      v: {
        fr: "Un faux serveur MCP et un faux portail. Chaque visiteur est classé scanner, agent IA, client MCP ou humain, et chaque requête est mappée sur MITRE ATLAS et ATT&CK.",
        en: "A fake MCP server and a fake portal. Each visitor is labelled scanner, AI agent, MCP client or human, and each request is mapped to MITRE ATLAS and ATT&CK.",
      },
    },
    {
      k: { fr: "L'audit", en: "The audit" },
      side: "d",
      v: {
        fr: "Les mêmes règles vérifient vos serveurs MCP et vos configurations clientes : secrets en clair, paquets sans version fixée, HTTP simple, accès à tout le disque.",
        en: "The same rules check your MCP servers and client configs: plaintext secrets, unpinned packages, plain HTTP, whole-disk access.",
      },
    },
    {
      k: { fr: "La boucle", en: "The loop" },
      v: {
        fr: "Ce que le piège attrape et qu'aucune règle ne couvre devient une règle candidate. Une personne la relit avant qu'elle ne serve.",
        en: "What the trap catches and no rule covers becomes a candidate rule. A person reviews it before it is used.",
      },
    },
    {
      k: { fr: "En CI", en: "In CI" },
      v: {
        fr: "Une action GitHub lit les configurations MCP du dépôt à chaque push et envoie ses trouvailles au code scanning, en SARIF.",
        en: "A GitHub action reads the repository's MCP configs on every push and sends its findings to code scanning, as SARIF.",
      },
    },
  ],
  problem: {
    fr: "Un fichier de configuration MCP versé dans un dépôt décide quels programmes les agents IA de l'équipe lancent et ce qu'ils peuvent toucher. Une clé d'API collée en clair, un paquet sans version, un serveur qui reçoit tout le disque, et tous ceux qui clonent le dépôt en héritent.",
    en: "An MCP config file committed to a repository decides which programs the team's AI agents start and what they can touch. One API key pasted in plain text, one unpinned package, one server handed the whole disk, and everyone who clones the repository inherits it.",
  },
  built: {
    fr: "Un seul moteur de règles pour deux usages. Le piège enregistre ce que les visiteurs envoient à un faux serveur MCP. L'audit applique les règles à vos serveurs et à vos configurations, et écrit un rapport terminal, JSON ou SARIF. La partie la plus récente pose des leurres, un faux serveur SSH, un faux panneau web et un faux serveur MCP, qui démasquent les agents IA autonomes : des notes cachées, qu'une personne ne voit pas, leur demandent de se déclarer.",
    en: "One rule engine for two jobs. The trap records what visitors send to a fake MCP server. The audit runs the rules on your servers and configs, and writes a terminal, JSON or SARIF report. The newest part sets out decoys, a fake SSH server, a fake web panel and a fake MCP server, that expose autonomous AI agents: hidden notes, which a person never sees, ask them to identify themselves.",
  },
  tables: [],
  dia: {
    logs: { fr: "Un seul moteur de règles", en: "One rule engine" },
    boxes: [
      {
        side: "atk",
        title: { fr: "Scanners, attaquants, agents IA", en: "Scanners, attackers, AI agents" },
        sub: {
          fr: "Ce qu'ils envoient reste une donnée : rien n'est exécuté.",
          en: "What they send stays data: nothing is run.",
        },
      },
      {
        side: "def",
        marks: ["mcp"],
        title: { fr: "Le piège", en: "The trap" },
        sub: {
          fr: "Faux serveur MCP et faux portail, jetons leurres uniques par visiteur.",
          en: "Fake MCP server and portal, decoy tokens unique to each visitor.",
        },
      },
      {
        side: "def",
        title: { fr: "Règle candidate, relue", en: "Candidate rule, reviewed" },
        sub: {
          fr: "Une personne la relit et lui donne son mappage MITRE.",
          en: "A person reviews it and gives it its MITRE mapping.",
        },
      },
      {
        side: "out",
        marks: ["github"],
        title: { fr: "L'audit", en: "The audit" },
        sub: {
          fr: "Serveurs, configurations clientes et exposition. SARIF pour la CI.",
          en: "Servers, client configs and exposure. SARIF for CI.",
        },
      },
    ],
  },
  shots: [
    {
      id: "demo",
      file: "posters/mcpot",
      video: "mcpot",
      wide: true,
      alt: {
        fr: "Terminal : l'audit mcpot signale un secret en clair, une commande piégée, un paquet sans version et un accès à tout le disque",
        en: "Terminal: the mcpot audit flags a plaintext secret, a trapped command, an unpinned package and whole-disk access",
      },
      caption: {
        fr: "Une charge inconnue attrapée par le piège devient une règle candidate, une personne la valide, et l'audit signale ensuite la même commande dans vos configurations.",
        en: "An unknown payload caught by the trap becomes a candidate rule, a person promotes it, and the audit then flags the same command in your configs.",
      },
      href: "https://redakarrach.github.io/mcpot/",
    },
  ],
  shotsNote: {
    fr: "Vraie sortie de l'outil sur un dossier de démonstration. Le jeton affiché est un leurre masqué.",
    en: "Real output from the tool on a demo folder. The token shown is a masked decoy.",
  },
  results: [
    {
      fr: "24 règles intégrées, de MCPOT-001 à MCPOT-024 : métadonnées de serveur, schémas d'outils, configurations clientes, fichier de verrouillage, point d'accès en direct et requêtes reçues par le piège.",
      en: "24 built-in rules, MCPOT-001 to MCPOT-024: server metadata, tool schemas, client configs, lockfile, live endpoint and requests received by the trap.",
    },
    {
      fr: "L'audit lit les configurations de Claude Desktop, Claude Code, Cursor, VS Code et Copilot, Cline, Windsurf, Gemini CLI, Codex, Zed et Kiro.",
      en: "The audit reads the configs of Claude Desktop, Claude Code, Cursor, VS Code and Copilot, Cline, Windsurf, Gemini CLI, Codex, Zed and Kiro.",
    },
    {
      fr: "L'action est publiée sur le GitHub Marketplace.",
      en: "The action is published on the GitHub Marketplace.",
    },
  ],
  limits: [
    {
      fr: "Ce sont des heuristiques. Les règles d'audit cherchent des motifs dans du texte : elles ratent une attaque formulée autrement et signalent des serveurs inoffensifs.",
      en: "These are heuristics. The audit rules match patterns in text: they miss an attack phrased another way and flag some harmless servers.",
    },
    {
      fr: "Le classement des visiteurs s'appuie sur des en-têtes et un rythme que le visiteur contrôle. Une étiquette est une piste, pas un verdict.",
      en: "Visitor labels rely on headers and timing that the visitor controls. A label is a lead, not a verdict.",
    },
    {
      fr: "Le piège est un outil de recherche : il montre ce qui atteint un faux serveur, pas ce qui se passe sur Internet.",
      en: "The trap is a research tool: it shows what reaches one fake server, not what is happening across the internet.",
    },
    {
      fr: "Les leurres pour agents IA ne sont pas encore dans une version publiée.",
      en: "The decoys for AI agents are not in a release yet.",
    },
  ],
  role: {
    fr: "J'ai écrit le moteur de règles, le piège, l'audit, les leurres et l'action GitHub.",
    en: "I wrote the rule engine, the trap, the audit, the decoys and the GitHub action.",
  },
  links: [
    { label: caseCopy.repo, href: "https://github.com/RedaKarrach/mcpot" },
    { label: caseCopy.walkthrough, href: "https://redakarrach.github.io/mcpot/" },
    {
      label: { fr: "mcpot sur le GitHub Marketplace", en: "mcpot on the GitHub Marketplace" },
      href: "https://github.com/marketplace/actions/mcpot-mcp-config-audit",
    },
  ],
  tools: ["Python", "MCP", "MITRE ATLAS", "SARIF", "GitHub Actions"],
  repos: [{ name: "mcpot", url: "https://github.com/RedaKarrach/mcpot", language: "Python" }],
  oldAnchors: ["tool-mcpot"],
};

export const cases: readonly CaseFile[] = [skyloop, keyleakTrailhound, redbench, mcpot];
