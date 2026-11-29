import type { AttackTechnique, Tactic } from "./types";

/** Tactics shown as matrix columns, in ATT&CK order. */
export const tactics: Tactic[] = [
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

/**
 * Only techniques that a project or a detforge rule detects or validates. Nothing aspirational:
 * roadmap items (T1046 for the SOC lab, T1059, T1071, T1021) are not listed here.
 */
export const techniques: AttackTechnique[] = [
  {
    id: "T1053.003",
    name: "Scheduled Task/Job: Cron",
    tactics: ["Execution", "Persistence", "Privilege Escalation"],
    project: "soc-lab",
    evidence: {
      fr: "Chaîne complète validée : test ART, alerte Wazuh, playbook Shuffle, cas TheHive #3.",
      en: "Full chain validated: ART test, Wazuh alert, Shuffle playbook, TheHive case #3.",
    },
  },
  {
    id: "T1543.002",
    name: "Create or Modify System Process: Systemd Service",
    tactics: ["Persistence", "Privilege Escalation"],
    project: "soc-lab",
    evidence: {
      fr: "Alerte traitée par le playbook.",
      en: "Alert processed by the playbook.",
    },
  },
  {
    id: "T1003",
    name: "OS Credential Dumping",
    tactics: ["Credential Access"],
    project: "soc-lab",
    evidence: {
      fr: "Alerte « Mimikatz Usage Detected » reçue dans TheHive.",
      en: '"Mimikatz Usage Detected" alert received in TheHive.',
    },
  },
  {
    id: "T1046",
    name: "Network Service Discovery",
    tactics: ["Discovery"],
    project: "recontool",
    evidence: {
      fr: "Balayages de ports détectés (3 ports distincts ou plus en 10 s) et mappés par alerte.",
      en: "Port sweeps detected (3+ distinct ports in 10 s) and mapped per alert.",
    },
  },
  {
    id: "T1557",
    name: "Adversary-in-the-Middle",
    tactics: ["Credential Access", "Collection"],
    project: "recontool",
    evidence: {
      fr: "ARP spoofing (même IP, nouvelle MAC) et redirections ICMP détectés et bloqués par l'agent.",
      en: "ARP spoofing (same IP, new MAC) and ICMP redirects detected and blocked by the agent.",
    },
  },
  {
    id: "T1498",
    name: "Network Denial of Service",
    tactics: ["Impact"],
    project: "recontool",
    evidence: {
      fr: "SYN floods (200 SYN ou plus vers un port en 10 s) détectés et source bloquée.",
      en: "SYN floods (200+ SYNs to one port in 10 s) detected and source blocked.",
    },
  },
  {
    id: "T1059.001",
    name: "Command and Scripting Interpreter: PowerShell",
    tactics: ["Execution"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « PowerShell Encoded Command Execution », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "PowerShell Encoded Command Execution", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1569.002",
    name: "System Services: Service Execution",
    tactics: ["Execution"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « PsExec Service Installation », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "PsExec Service Installation", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1053.005",
    name: "Scheduled Task/Job: Scheduled Task",
    tactics: ["Execution", "Persistence", "Privilege Escalation"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « Scheduled Task Created to Run From a User-Writable Path », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "Scheduled Task Created to Run From a User-Writable Path", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1547.001",
    name: "Boot or Logon Autostart Execution: Registry Run Keys",
    tactics: ["Persistence", "Privilege Escalation"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « Run Key Pointing at a User-Writable Path », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "Run Key Pointing at a User-Writable Path", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1548.002",
    name: "Abuse Elevation Control Mechanism: Bypass UAC",
    tactics: ["Privilege Escalation", "Defense Evasion"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « UAC Bypass via fodhelper Registry Hijack », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "UAC Bypass via fodhelper Registry Hijack", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1070.001",
    name: "Indicator Removal: Clear Windows Event Logs",
    tactics: ["Defense Evasion"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « Windows Event Log Cleared With wevtutil », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "Windows Event Log Cleared With wevtutil", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1218.010",
    name: "System Binary Proxy Execution: Regsvr32",
    tactics: ["Defense Evasion"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « Regsvr32 Loading a Remote Scriptlet », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "Regsvr32 Loading a Remote Scriptlet", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1003.001",
    name: "OS Credential Dumping: LSASS Memory",
    tactics: ["Credential Access"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « LSASS Memory Access From an Unexpected Process », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "LSASS Memory Access From an Unexpected Process", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1069.002",
    name: "Permission Groups Discovery: Domain Groups",
    tactics: ["Discovery"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « Domain Account and Group Discovery With net », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "Domain Account and Group Discovery With net", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1087.002",
    name: "Account Discovery: Domain Account",
    tactics: ["Discovery"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « Domain Account and Group Discovery With net », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "Domain Account and Group Discovery With net", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1021.002",
    name: "Remote Services: SMB/Windows Admin Shares",
    tactics: ["Lateral Movement"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « PsExec Service Installation », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "PsExec Service Installation", tested against matching events, near misses and a benign baseline.',
    },
  },
  {
    id: "T1490",
    name: "Inhibit System Recovery",
    tactics: ["Impact"],
    project: "detforge",
    evidence: {
      fr: "Règle Sigma « Volume Shadow Copies Deleted », testée sur des événements positifs, des quasi-faux positifs et une base bénigne.",
      en: 'Sigma rule "Volume Shadow Copies Deleted", tested against matching events, near misses and a benign baseline.',
    },
  },
];

export const techniqueById = Object.fromEntries(techniques.map((t) => [t.id, t])) as Record<
  string,
  AttackTechnique
>;
