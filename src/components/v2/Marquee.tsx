import type { JSX } from "react";

const ITEMS = [
  "Burp Suite",
  "Nmap",
  "AWS IAM",
  "CloudTrail",
  "Wazuh",
  "Sigma",
  "MITRE ATT&CK",
  "TheHive",
  "Shuffle",
  "Cortex",
  "Atomic Red Team",
  "Scapy",
  "Docker",
  "Python",
  "TypeScript",
  "Django",
  "React",
  "Ollama",
] as const;

/** Endless strip of the stack, duplicated once so the loop is seamless. */
export function Marquee(): JSX.Element {
  return (
    <div
      className="marquee border-line bg-coal/60 overflow-hidden border-y py-5"
      aria-label="Stack"
    >
      <ul className="marquee-track wide text-soft text-sm font-bold">
        {[...ITEMS, ...ITEMS].map((item, i) => (
          <li
            key={`${item}-${i}`}
            className="flex items-center gap-8 pr-8"
            aria-hidden={i >= ITEMS.length}
          >
            {item}
            <span className="text-gold" aria-hidden="true">
              ✦
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
