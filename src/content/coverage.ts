import type { CoverageCell, CoverageSource, L } from "./types";

/**
 * The coverage matrix. Only techniques that a project or a rule really
 * detects, each with the way it was checked and a link to the evidence.
 * `source` is the honest label: a rule tested in CI on synthetic events, a
 * detection seen working in a lab, or a rule checked with sample events only.
 */

export const COVERAGE_SOURCES: readonly CoverageSource[] = ["lab", "ci", "sample"];

/** Tactics shown as rows, in ATT&CK order. */
export const coverageTactics: readonly string[] = [
  "Initial Access",
  "Execution",
  "Persistence",
  "Privilege Escalation",
  "Defense Evasion",
  "Credential Access",
  "Discovery",
  "Lateral Movement",
  "Collection",
  "Impact",
];

const TACTIC_NAMES: Readonly<Record<string, L>> = {
  "Initial Access": { fr: "Accès initial", en: "Initial Access" },
  Execution: { fr: "Exécution", en: "Execution" },
  Persistence: { fr: "Persistance", en: "Persistence" },
  "Privilege Escalation": { fr: "Élévation de privilèges", en: "Privilege Escalation" },
  "Defense Evasion": { fr: "Évasion des défenses", en: "Defense Evasion" },
  "Credential Access": { fr: "Accès aux identifiants", en: "Credential Access" },
  Discovery: { fr: "Découverte", en: "Discovery" },
  "Lateral Movement": { fr: "Mouvement latéral", en: "Lateral Movement" },
  Collection: { fr: "Collecte", en: "Collection" },
  Impact: { fr: "Impact", en: "Impact" },
};

export const coverageCopy = {
  title: { fr: "Ce que mes détections couvrent", en: "What my detections cover" },
  sub: {
    fr: "Chaque case est une technique MITRE ATT&CK détectée par un de mes projets, et mène à sa preuve. La couleur dit comment elle a été vérifiée.",
    en: "Each cell is a MITRE ATT&CK technique one of my projects detects, and leads to its evidence. The colour says how it was checked.",
  },
  tactics: TACTIC_NAMES,
  key: {
    lab: { fr: "Validée en lab", en: "Validated in the lab" },
    ci: { fr: "Testée en CI", en: "Tested in CI" },
    sample: { fr: "Événements de test seulement", en: "Sample events only" },
  } satisfies Record<"lab" | "ci" | "sample", L>,
  pick: {
    fr: "Choisissez une case pour voir la règle et sa preuve.",
    en: "Pick a cell to see the rule and its evidence.",
  },
  open: { fr: "Ouvrir la preuve", en: "Open the evidence" },
  all: { fr: "Toutes les techniques couvertes", en: "Every technique covered" },
};

const SOC_LAB = "https://github.com/RedaKarrach/distributed-soc-lab";
const RECONTOOL = "https://github.com/RedaKarrach/NetworkReconnaissanceTool";
const DETFORGE_RULES = "https://github.com/RedaKarrach/detforge/blob/main/rules/windows";
const SKYLOOP_DETECTION = "https://github.com/RedaKarrach/skyloop/blob/main/docs/detection.md";
const SKYLOOP_SCENARIOS =
  "https://github.com/RedaKarrach/skyloop/blob/main/docs/attack-scenarios.md";

const labCells: readonly CoverageCell[] = [
  {
    id: "T1053.003",
    name: "Scheduled Task/Job: Cron",
    tactics: ["Execution", "Persistence", "Privilege Escalation"],
    source: "lab",
    from: "soc-lab",
    evidence: {
      fr: "Lab SOC distribué : un test Atomic Red Team déclenche une alerte Wazuh, un playbook Shuffle, puis un cas TheHive.",
      en: "Distributed SOC lab: an Atomic Red Team test raises a Wazuh alert, a Shuffle playbook, then a TheHive case.",
    },
    href: SOC_LAB,
  },
  {
    id: "T1543.002",
    name: "Create or Modify System Process: Systemd Service",
    tactics: ["Persistence", "Privilege Escalation"],
    source: "lab",
    from: "soc-lab",
    evidence: {
      fr: "Lab SOC distribué : alerte traitée par le playbook.",
      en: "Distributed SOC lab: alert processed by the playbook.",
    },
    href: SOC_LAB,
  },
  {
    id: "T1003",
    name: "OS Credential Dumping",
    tactics: ["Credential Access"],
    source: "lab",
    from: "soc-lab",
    evidence: {
      fr: "Lab SOC distribué : alerte « Mimikatz Usage Detected » reçue dans TheHive.",
      en: 'Distributed SOC lab: "Mimikatz Usage Detected" alert received in TheHive.',
    },
    href: SOC_LAB,
  },
  {
    id: "T1046",
    name: "Network Service Discovery",
    tactics: ["Discovery"],
    source: "lab",
    from: "recontool",
    evidence: {
      fr: "ReconTool : balayages de ports détectés sur un réseau de lab isolé, avec ses propres attaques simulées.",
      en: "ReconTool: port sweeps detected on an isolated lab network, with its own simulated attacks.",
    },
    href: RECONTOOL,
  },
  {
    id: "T1557",
    name: "Adversary-in-the-Middle",
    tactics: ["Credential Access", "Collection"],
    source: "lab",
    from: "recontool",
    evidence: {
      fr: "ReconTool : ARP spoofing et redirections ICMP détectés sur un réseau de lab isolé.",
      en: "ReconTool: ARP spoofing and ICMP redirects detected on an isolated lab network.",
    },
    href: RECONTOOL,
  },
  {
    id: "T1498",
    name: "Network Denial of Service",
    tactics: ["Impact"],
    source: "lab",
    from: "recontool",
    evidence: {
      fr: "ReconTool : SYN floods détectés sur un réseau de lab isolé.",
      en: "ReconTool: SYN floods detected on an isolated lab network.",
    },
    href: RECONTOOL,
  },
];

interface SigmaRule {
  readonly id: string;
  readonly name: string;
  readonly tactics: readonly string[];
  readonly title: string;
  readonly file: string;
}

const sigmaRules: readonly SigmaRule[] = [
  {
    id: "T1059.001",
    name: "Command and Scripting Interpreter: PowerShell",
    tactics: ["Execution"],
    title: "PowerShell Encoded Command Execution",
    file: "execution/powershell_encoded_command.yml",
  },
  {
    id: "T1569.002",
    name: "System Services: Service Execution",
    tactics: ["Execution"],
    title: "PsExec Service Installation",
    file: "lateral_movement/psexec_service_install.yml",
  },
  {
    id: "T1053.005",
    name: "Scheduled Task/Job: Scheduled Task",
    tactics: ["Execution", "Persistence", "Privilege Escalation"],
    title: "Scheduled Task Created to Run From a User-Writable Path",
    file: "persistence/scheduled_task_from_user_writable_path.yml",
  },
  {
    id: "T1547.001",
    name: "Boot or Logon Autostart Execution: Registry Run Keys",
    tactics: ["Persistence", "Privilege Escalation"],
    title: "Run Key Pointing at a User-Writable Path",
    file: "persistence/registry_run_key_persistence.yml",
  },
  {
    id: "T1548.002",
    name: "Abuse Elevation Control Mechanism: Bypass UAC",
    tactics: ["Privilege Escalation", "Defense Evasion"],
    title: "UAC Bypass via fodhelper Registry Hijack",
    file: "privilege_escalation/uac_bypass_fodhelper.yml",
  },
  {
    id: "T1070.001",
    name: "Indicator Removal: Clear Windows Event Logs",
    tactics: ["Defense Evasion"],
    title: "Windows Event Log Cleared With wevtutil",
    file: "defense_evasion/wevtutil_clear_log.yml",
  },
  {
    id: "T1218.010",
    name: "System Binary Proxy Execution: Regsvr32",
    tactics: ["Defense Evasion"],
    title: "Regsvr32 Loading a Remote Scriptlet",
    file: "defense_evasion/regsvr32_remote_scriptlet.yml",
  },
  {
    id: "T1003.001",
    name: "OS Credential Dumping: LSASS Memory",
    tactics: ["Credential Access"],
    title: "LSASS Memory Access From an Unexpected Process",
    file: "credential_access/lsass_memory_access.yml",
  },
  {
    id: "T1069.002",
    name: "Permission Groups Discovery: Domain Groups",
    tactics: ["Discovery"],
    title: "Domain Account and Group Discovery With net",
    file: "discovery/net_domain_group_discovery.yml",
  },
  {
    id: "T1087.002",
    name: "Account Discovery: Domain Account",
    tactics: ["Discovery"],
    title: "Domain Account and Group Discovery With net",
    file: "discovery/net_domain_group_discovery.yml",
  },
  {
    id: "T1021.002",
    name: "Remote Services: SMB/Windows Admin Shares",
    tactics: ["Lateral Movement"],
    title: "PsExec Service Installation",
    file: "lateral_movement/psexec_service_install.yml",
  },
  {
    id: "T1490",
    name: "Inhibit System Recovery",
    tactics: ["Impact"],
    title: "Volume Shadow Copies Deleted",
    file: "impact/shadow_copy_deletion.yml",
  },
];

const sigmaCells: readonly CoverageCell[] = sigmaRules.map((rule) => ({
  id: rule.id,
  name: rule.name,
  tactics: [...rule.tactics],
  source: "ci",
  from: "detforge",
  evidence: {
    fr: `detforge : règle Sigma « ${rule.title} », testée en CI sur des événements synthétiques : positifs, quasi-faux positifs et base bénigne.`,
    en: `detforge: Sigma rule "${rule.title}", tested in CI on synthetic events: matching events, near misses and a benign baseline.`,
  },
  href: `${DETFORGE_RULES}/${rule.file}`,
}));

const SEEN_IN_ROUNDS: L = {
  fr: "vue pendant les tours d'attaque du lab.",
  en: "seen during the lab's attack rounds.",
};
const SAMPLE_ONLY: L = {
  fr: "vérifiée avec des événements de test seulement, aucune étape d'attaque ne l'a déclenchée.",
  en: "checked with sample events only, no attack step fired it.",
};

interface WazuhRule {
  readonly id: string;
  readonly name: string;
  readonly tactics: readonly string[];
  readonly rule: L;
  readonly seen: boolean;
}

const wazuhRules: readonly WazuhRule[] = [
  {
    id: "T1190",
    name: "Exploit Public-Facing Application",
    tactics: ["Initial Access"],
    rule: {
      fr: "règles sur l'énumération d'identifiants, le SSRF et l'injection de commande,",
      en: "rules on ID enumeration, SSRF and command injection,",
    },
    seen: true,
  },
  {
    id: "T1078.004",
    name: "Valid Accounts: Cloud Accounts",
    tactics: ["Initial Access"],
    rule: { fr: "règle « clé surveillée utilisée »,", en: "watched-key rule," },
    seen: true,
  },
  {
    id: "T1059",
    name: "Command and Scripting Interpreter",
    tactics: ["Execution"],
    rule: {
      fr: "injection de commande, vue dans le journal d'accès et dans celui de l'application,",
      en: "command injection, seen in the access log and in the app log,",
    },
    seen: true,
  },
  {
    id: "T1548",
    name: "Abuse Elevation Control Mechanism",
    tactics: ["Privilege Escalation"],
    rule: {
      fr: "règle critique sur l'élévation de privilèges IAM,",
      en: "critical rule on IAM privilege escalation,",
    },
    seen: true,
  },
  {
    id: "T1552.005",
    name: "Unsecured Credentials: Cloud Instance Metadata API",
    tactics: ["Credential Access"],
    rule: {
      fr: "règles sur les requêtes vers le service de métadonnées,",
      en: "rules on requests to the metadata service,",
    },
    seen: true,
  },
  {
    id: "T1580",
    name: "Cloud Infrastructure Discovery",
    tactics: ["Discovery"],
    rule: { fr: "règle de rafale de découverte,", en: "discovery-burst rule," },
    seen: true,
  },
  {
    id: "T1087.004",
    name: "Account Discovery: Cloud Account",
    tactics: ["Discovery"],
    rule: { fr: "règle de rafale de découverte,", en: "discovery-burst rule," },
    seen: true,
  },
  {
    id: "T1098.001",
    name: "Account Manipulation: Additional Cloud Credentials",
    tactics: ["Persistence"],
    rule: { fr: "règle « nouvelle clé d'accès IAM »,", en: "new IAM access key rule," },
    seen: false,
  },
  {
    id: "T1562.008",
    name: "Impair Defenses: Disable or Modify Cloud Logs",
    tactics: ["Defense Evasion"],
    rule: {
      fr: "règle « CloudTrail arrêté, supprimé ou modifié »,",
      en: "CloudTrail stopped, deleted or changed rule,",
    },
    seen: false,
  },
  {
    id: "T1555.006",
    name: "Credentials from Password Stores: Cloud Secrets Management Stores",
    tactics: ["Credential Access"],
    rule: {
      fr: "règle « secret de la base lu par un autre que le serveur »,",
      en: "database secret read by anyone but the server rule,",
    },
    seen: false,
  },
  {
    id: "T1110.001",
    name: "Brute Force: Password Guessing",
    tactics: ["Credential Access"],
    rule: {
      fr: "règle sur les échecs de connexion répétés,",
      en: "rule on repeated failed logins,",
    },
    seen: false,
  },
];

const wazuhCells: readonly CoverageCell[] = wazuhRules.map((rule) => {
  const how = rule.seen ? SEEN_IN_ROUNDS : SAMPLE_ONLY;
  return {
    id: rule.id,
    name: rule.name,
    tactics: [...rule.tactics],
    source: rule.seen ? "lab" : "sample",
    from: "skyloop",
    evidence: {
      fr: `SkyLoop, Wazuh : ${rule.rule.fr} ${how.fr}`,
      en: `SkyLoop, Wazuh: ${rule.rule.en} ${how.en}`,
    },
    href: rule.seen ? SKYLOOP_SCENARIOS : SKYLOOP_DETECTION,
  };
});

export const coverageCells: readonly CoverageCell[] = [...wazuhCells, ...labCells, ...sigmaCells];
