# Portfolio redesign: design direction

Step 1 of 2. This file, the two prototypes and the screenshots are everything the rebuild session needs.
Nothing outside `design/` was touched. Nothing is committed.

**Decision (2026-12-25): build Prototype A.** B stays in the folder as a reference only. Where this file gives values for both, use A's.

- `a/index.html`: Prototype A, **Attack path**. Dark. The lab's AWS account drawn as a map; the intruder's path is drawn across it and the detections stand up on it.
- `b/index.html`: Prototype B, **Two screens**. Light. The intruder's terminal faces the defense console, with the key's state between them.
- `shots/`: both prototypes at 390x844, 768x1024, 1280x720, 1440x900, plus replay states, French, 360 px, 1920 px and the brief's original palette.
- `logos/`, `fonts/`: the files both prototypes load.

Open either file directly in a browser. Useful addresses: `?lang=fr`, `?beat=2.5` (any point from 0 to 5), `?auto=0` (no arrival animation), `?open=4` (a screenshot frame open), `?theme=brief` (the brief's burgundy and gold palette).

## 1. What changed since the brief, and why

Three things in the brief were overruled by later feedback. The rebuild should follow the feedback.

1. **A flat two-lane table was rejected as generic, and two abstract 3D versions were rejected as "an AI generated portfolio" that did not read as cybersecurity.** The direction now gets its security character from real working material: commands, alert fields, ATT&CK technique numbers, an attack-path diagram, and project pages laid out like incident reports.
2. **Official logos are wanted** (Kali for the attacker, AWS service icons, Wazuh for the detections). The brief's ban on security decoration still stands; a logo is allowed only where it names a tool or service that was really used at that spot.
3. **The brief's colours were judged not right for a security person.** Both prototypes now default to a red-team / blue-team palette. The brief's palette is kept behind a switch (under the replay, or `?theme=brief`) so the two can be compared. One has to be chosen before the rebuild.

Still in force from the brief: no grey text, no serif, no pills or badges, no monospace labels, no step dots, no numbered eyebrows, no glow or glass, no matrix rain, padlocks, shields, hoods, neon green or fake "access granted". Monospace only for real commands and real output. Motion is transform and opacity only. Native scroll only.

## 2. Research notes

Twelve references were studied, most of them from fetched page source rather than a rendered page, so the notes on layout are firmer than the notes on motion.

| Reference | What works | What not to copy |
| --- | --- | --- |
| ciechanow.ski | The first thing on screen is the thing itself, and the reader drives it | The length; a portfolio has thirty seconds |
| Bret Victor, explorable explanations | One state, many views of it, all in step | Sliders everywhere |
| ncase.me/trust | One mechanic repeated until it is understood | The game framing and the cartoon tone |
| The Pudding | Discrete stops; the text still makes sense with the graphic off | Scroll-driven pinning (banned here) |
| githistory.xyz, lichess analysis board | A replay with previous and next, keyboard first | Dense chrome around the board |
| Datadog Security Labs, Stratus Red Team | Technique names, ATT&CK numbers and real commands carry authority on their own | Long prose before the evidence |
| Sysdig SCARLETEEL write-up, threats.wiz.io | Attack-path diagrams with real service icons are how this field draws an incident | Vendor gloss, gradients |
| Cloudflare and GitLab post-mortems | Plain sentences, ordered steps, a named limit at the end | Clock times (none are published here) |
| brittanychiang.com, paco.me, rauno.me | Quiet surroundings, one idea, precise type | The look itself; it is now the default developer portfolio |
| sa.my and typical security portfolios | Nothing | Matrix rain, fake bash navigation, Kali skins, particle networks, HUD frames |

What carried over: the replay is the first thing on screen, it is one mechanic, the reader controls it in discrete steps, every artefact is real (or marked as a stand-in), and the text reads alone.

## 3. The obvious version, and how it is avoided

The obvious version is a dark page, a green-on-black terminal that types the name, a row of identical project cards with tags, three big-number stat cards, a skills grid with progress bars and a contact form. It says "developer who likes security".

Avoided by: opening on a real incident instead of a slogan; showing the defense as alerts with rule fields and technique numbers instead of a skills list; presenting each project as a case file (target, attack lane, defense lane, attack-path table) instead of a card; and using colour only to say who did something.

## 4. The concept in five lines

1. The home page opens on one incident from the lab, replayed in five ordered steps.
2. Two sides are always visible: what the intruder did, and what the defense that Reda built answered.
3. Every step is real material: the command typed, the alert that fired, the technique it maps to, a screenshot behind it.
4. The same two sides carry through the site: red for the attack, blue for the defense, on project pages, tables and diagrams.
5. Everything around the replay stays quiet: one typeface, flat fills, no ornament.

## 5. Colour tokens

Colour says who is acting. It is never decoration. Fills carry state; text on a fill is always the ground colour or its partner below.

| Token | Red / blue palette (default) | Brief palette | Meaning |
| --- | --- | --- | --- |
| `--ground` (A), `--ink` (B) | `#06080c` | near-black from the current site | Page ground in A; text and terminal panes in B |
| `--ivory` | `#e8edf4` (A), `#eef1f5` (B) | `#f4ece0` | Text in A; page ground in B |
| `--rose` | `#ff4757` | `#df8691` | The intruder: his path, his commands' prompt, his column |
| `--wine` | `#0f3a73` | `#6e2733` | An alert: the defense has seen something |
| `--gold` | `#7cc0ff` | `#d8bb8b` | The defense acting: key disabled, report written, "what I built" |

Contrast, computed from the token values: red on ground 6.0:1; light blue on navy 5.8:1; ground on light blue 10.3:1; ground on red 6.0:1; gold on burgundy 5.7:1; main text on ground above 15:1. Nothing is below 4.5:1. There is no grey; secondary text is the same colour at a lighter weight or smaller size.

The logos keep their own colours and are the only other colour on the page.

## 6. Type

Two families at most, self-hosted, variable, Latin subset, in `fonts/`.

- **A:** Bricolage Grotesque (variable) for everything, Martian Mono for commands and output.
- **B:** Archivo (variable weight and width, fetched from the `@fontsource-variable/archivo` package, OFL, licence file included) for everything, Martian Mono for commands and output. Headlines use width 64% at weight 840.

| Role | A | B |
| --- | --- | --- |
| Name | 50 px in the rail; 68 px tablet | one line, `min(8.5vw, 118px)`; `15.4vw` on a phone |
| Section heading | `clamp(26px, 2.6vw, 34px)` | condensed, same range |
| Step sentence | 21 px, weight 620 | 22 px condensed |
| Critical alert | 32 px (27 px in the feed) | about 1.8 times a step sentence |
| Body | 16.5 to 18 px | same |
| Project title | `clamp(72px, 15vw, 210px)` | `clamp(84px, 17vw, 230px)`, line height 0.9 |
| Case title (home) | `clamp(56px, 8.6vw, 118px)` first, `clamp(38px, 4.4vw, 58px)` second | same |
| Commands and output | Martian Mono 11 px | Martian Mono 11 to 12 px |

Known weakness: output text in A's alert feed is 10 px. The rebuild should not go under 12 px for anything a reader is meant to read; widen the feed column or shorten the stand-in text.

Hierarchy is carried by size and weight only. No uppercase labels, no letter-spaced eyebrows.

## 7. Spacing and grid

- Page padding 20 px on a phone, 32 px from 760 px.
- Vertical rhythm in steps of 4: 8, 12, 16, 22 (between steps), 44 (between sections).
- **A:** from 1100 px, a fixed 318 px identity rail on the left and the replay on the right. Inside the replay, a map column and a 304 px alert feed. Below 1100 px everything is one column.
- **B:** one centred column up to about 1320 px. From 900 px the replay is three columns: terminal, a 128 px key-state spine, console.
- Hairlines are 1 to 1.5 px in the text colour. No shadows, no rounded corners, no cards.

## 8. Components

1. **Identity block**: name, one sentence, portrait (used once), status line, CV and contact buttons, language switch.
2. **Replay** (section 10).
3. **Step block, intruder**: who, plain sentence, command and masked output, icons of the AWS services the calls touch.
4. **Step block, defense**: who, plain sentence, two alert fields, link to the screenshot. Three variants by fill: alert, critical alert, action (key disabled, report).
5. **Key-state plate**: active, flagged, disabled.
6. **Screenshot frame**: one per step, opened by its link, closed by a link that returns focus.
7. **Case entry** (home): title, one-line kind, image, facts table with an attack row and a defense row.
8. **Case file top** (project page): title, one line, facts table, problem / what I built pair, attack-path table, how-it-works diagram.
9. **Attack-path table**: step, intruder, ATT&CK technique, detection or response, evidence. On a phone each row stacks with its labels.
10. **Tools row**: each tool's own mark (24 px high) and its name, in a plain wrapping row inside the facts table. See section 9 for which tools get a mark.
11. **Phone map**: the attack path, flat and top to bottom (section 11).
12. **Buttons**: 44 px high, square, solid or outlined. Focus is a 2 px outline offset from the control.
13. Still to design in the rebuild, following the same parts: proof sentences, the compact index with a filter, the detection coverage matrix, path, contact.

## 9. Logos

| Logo | Source | Used for |
| --- | --- | --- |
| Kali dragon | kali.org, `images/kali-dragon-icon.svg` | The intruder, if the teammate really worked from Kali |
| Wazuh wordmark (light and dark) | `wazuh/wazuh-dashboard-plugins` repository, theme logos | The detections |
| AWS S3, IAM, EC2, STS, IAM permissions | `awslabs/aws-icons-for-plantuml`, 64 px PNG | The services each call touches |
| AWS logo, AWS CloudTrail | same AWS icon repository | Project tools rows, the how-it-works diagram |
| Python | python.org's own asset store, `python-logo-only.png` | Project tools rows |
| Claude | claude.ai, `favicon.svg` | SkyLoop's tools row and its AI-agents box |

**Tools on every project.** Each project, on the home page and on its own page, gets a Tools row: the tool's own mark followed by its name, set in a plain row (no box, no chip). In the how-it-works diagram a mark sits in front of the box it belongs to. The site already keeps a brand list in `src/content/brands.ts` and `src/content/brand-icons.generated.ts`; the rebuild should extend that list instead of starting a second one.

The tools below are read from the site's own `src/content/site.ts`. "Mark" means the tool has an official logo to fetch from its owner; "name" means it is a library, a format or a standard and stays plain text.

| Project | Mark | Name only |
| --- | --- | --- |
| SkyLoop | AWS, Wazuh, Python, Claude | |
| TrailHound | Python, AWS CloudTrail, DuckDB | Sigma, STIX 2.1 |
| keyleak | Python, AWS CloudTrail | boto3 |
| loot | Python | click, rich |
| detforge | Python, GitHub Actions | pySigma |
| taintline | Python, AWS CloudTrail, Model Context Protocol | STIX 2.1 |
| mcpot | Python, Model Context Protocol, GitHub Actions | MITRE ATLAS, SARIF |
| soc-llm-bench | Python, Hugging Face, Ollama | MITRE ATT&CK |
| footprint | Python, Docker | OSINT |
| redbench | Python, Ollama | LLM security |
| Distributed SOC lab | Wazuh, Shuffle, TheHive, Cortex | |
| ReconTool | Python, Scapy, React | |

Done in the prototype: SkyLoop (all four marks) and TrailHound (Python and CloudTrail; DuckDB's mark is still to fetch: the logo file paths tried on duckdb.org returned "not found", and only the site's small touch icon was reachable, which is not the logo file; take the real one from DuckDB's own logo page). The other ten are for the rebuild. MITRE asks that its names and logos not be used as endorsement, so ATT&CK and ATLAS stay as text with the technique numbers.

Rules: a logo appears only where it names the tool or service used at that point; it is never recoloured, stretched or used as a background. Kali and Wazuh are trademarks, so they label and nothing more. For the rebuild, take the AWS icons as SVG from AWS's own Architecture Icons package (the PNGs here are soft at high pixel density) and check each owner's usage page before publishing. AWS's line-drawn resource icons (STS, permissions) sit on a white square because they are drawn for a light ground.

## 10. The Replay, exactly

**Content, in order.** Intruder first, then the defense's answer. No clock times or durations anywhere.

| Step | Intruder | Defense | Key state after |
| --- | --- | --- | --- |
| 1 | A leaked cloud key is used for the first time | The key is on a watch list: alert | flagged |
| 2 | Looks around: storage, users, servers | A burst of discovery calls: alert | flagged |
| 3 | Tries to get more rights | Critical alert | flagged |
| 4 | Uses the key again | The key is disabled automatically | disabled |
| 5 | Next call: refused | A report is ready for the analyst | disabled |

Reda built the defense side; his teammate ran the intruder side. The intro sentence says so.

**Markup.** An ordered list of five items. Each item holds a visually hidden heading ("Step n"), the intruder block, the key state, the defense block and a link to that step's screenshot. This is the whole content; everything else is presentation. With JavaScript off, with reduced motion, and in a screen reader it is a complete static list in the right order. Checked: both prototypes render all five steps with JavaScript disabled.

**State.** One number, `p`, from 0 to 5. Every moving thing is a function of `p`. Within a step, the intruder's part happens in the first half and the defense's answer in the second.

**Resting state.** The complete record (`p = 5`). On arrival, once, the record fills from 0 to 5 quickly (A 4.2 s, B 3.4 s) and then rests. Nothing moves while the page is idle.

**Controls.** Play / Pause / Replay, previous, next, and a live text readout ("Step 3 of 5 · key flagged"). Arrow keys step, Home and End jump, when focus is in the control group. The previous and next buttons are marked unavailable at the ends but stay focusable (a button that disables itself under focus drops the keyboard; this was a real bug, found and fixed). Checked by script: Home, Right arrow and End move the readout correctly in both prototypes.

**Timing.** Play runs one step in 1.7 s, rests 1.1 s, and goes on. Replay from the end rewinds in 0.5 s first. A manual step takes `250 ms + 1 s per step travelled`, capped at 1.8 s. `p` moves linearly; each element has its own window inside the step, which is what staggers them.

**A, attack path (from 1100 px, motion allowed).** The map is a flat board tilted 44 degrees. Nodes: the intruder with the masked key, the account door, STS, S3, IAM, EC2, the admin policy. Per step: the red line draws to the node (first 45% of the step), the node gets a red frame (35 to 50%), an alert flag stands up on it (about 60 to 80%), and the matching alert appears in the feed. At step 4 a bar closes the account door and a "key disabled" sign goes up; the lines inside the account dim. At step 5 a new line stops at the door under "refused". The line under the map shows the current step's sentence and command. The map is hidden from assistive technology; the list carries the content.

**B, two screens (from 900 px, motion allowed).** Two dark panes turned 10 degrees toward each other. Each step adds a row: the command appears on the left, the key-state plate in the spine, then the alert on the right. The panes grow with the record.

**Reduced motion.** No tween. The record is shown complete; A shows the finished map as a still figure above the list. Checked by script: neither prototype enters the animated mode when the system asks for reduced motion.

**Screenshots.** Each step's link opens one real screenshot below the replay and moves focus to it; "Close" returns focus to the link. The prototypes use labelled placeholder frames.

## 11. Phone and tablet

- Below the wide layout the replay is the list itself, in normal page flow. It never pins and never touches scrolling.
- Each step is three stacked blocks: intruder (with the Kali mark and the service icons), key state, defense (with the Wazuh mark).
- From 760 px, A shows the finished map as a still figure above the list (same tilt as the laptop, 430 px tall).
- **Below 760 px, A shows the map flat and top to bottom**, above the list. It is built and checked in the prototype at 390 px and at 360 px in French:
  - It is the same markup as the laptop map. A script moves each piece to its node's phone position; nothing is duplicated.
  - The board is the full column width and 560 px tall, with no tilt and no perspective.
  - Node positions, as a percentage of the board (across, down): intruder 50, 4; account door 50, 17; STS 50, 33; S3 14, 50; EC2 86, 50; IAM 50, 68; admin policy 50, 88. The account outline starts at the door and runs to the bottom.
  - Icons are 40 px, centred on their node, inside a 50 px outline; a node the intruder touched gets a 3 px red frame 6 px outside it.
  - On the centre line, a node's name sits to its left (right-aligned, 36 px from the centre) and its alert sits to its right (36 px from the centre). S3 and EC2 carry their names underneath.
  - At the door, the bar is horizontal (72 by 9 px), "refused" sits to its left and "key disabled" to its right. The account's name sits inside its bottom-left corner.
  - Text: names 14.5 px, second lines and alerts 13.5 px, critical alert 15 px.
  - It is a still figure of the finished incident. It does not animate, it is hidden from assistive technology, and with JavaScript off it is absent and the list stands alone.
  - It adds about 620 px to the page, so the first phone screen ends on the intruder and the account door.
- All links and buttons are at least 44 px high. Checked by script at 390 px: none smaller. (In A's desktop feed the whole alert is the link target.)
- French is the longer language and was checked at 360, 390 and 1280 px: no clipping, no horizontal scroll at any tested width from 360 to 1920.

Length. The brief allows 7 laptop screens and 10 phone screens for the home page. The replay alone is about 1 laptop screen and, with the phone map, 2.9 phone screens (2,457 px at 390 px wide). With the identity block that is 3.7 of the 10 phone screens, so the rest (proof, four cases, index, coverage, path, contact) has 6.3. That is tight. If it does not fit, shorten the list on phones before touching the map: fold each step's command and alert fields behind the step's sentence, which saves roughly one screen.

## 12. Project pages as case files

The order from the brief (problem, what I built, how it works, evidence, results, limits, my role, links) is kept, in the form a security reader expects:

1. Title and one line.
2. Facts table: status, target, rules, attack lane, defense lane, stack.
3. The problem (red) beside what I built (blue).
4. **Attack path and detections**: the table from section 8, one row per step, each with its ATT&CK technique and a link to evidence.
5. How it works: one diagram, attack on the left, logs in the middle, defense on the right.
6. Results, limits, my role, links (not prototyped; plain sentences, no number cards).

## 13. Motion rules

- Only `transform` and `opacity` change. No blur, no canvas, no animation while idle.
- Things draw, stand up or fade in place; nothing flies in from off screen.
- Text blocks never change angle during an animation (large rotations made Chrome render text badly in an earlier version).
- One arrival animation per page, then stillness until the reader acts.
- Page transitions in the rebuild: none, or a plain cross-fade under 200 ms. The two colours are what carry between pages, not movement.

## 14. Content still to supply

Everything below is a stand-in in the prototypes and is flagged as such on the page:

- The real commands and masked output for each step.
- The real Wazuh rule names and descriptions, the playbook name, the report file name.
- ATT&CK mapping. Proposed, to confirm: step 1 T1078.004 Valid Accounts: Cloud Accounts; step 2 T1580 Cloud Infrastructure Discovery; step 3 T1098.003 Account Manipulation: Additional Cloud Roles; step 4 T1078.004; step 5 none (the call fails).
- Five real screenshots, one per step, with keys masked.
- A real image for SkyLoop (placeholder now).
- Whether the teammate really worked from Kali. If not, the intruder's mark changes to the tool actually used.
- The hero sentence and all French text are drafts.
- The official marks for the ten projects not prototyped, and DuckDB's for TrailHound (section 9). Each is to be taken from its owner's site, with that owner's usage rules checked.
- The tool lists in section 9 come from `src/content/site.ts` as it stood in this clone. The brief said to skip that folder; it was read only for those lists, after the request to show official logos for every project.

## 15. Checks run

- Screenshots at 390x844, 768x1024, 1280x720, 1440x900, 1920x1080 and 360x800 (French): no horizontal overflow, no console errors.
- JavaScript off: full static list in both.
- Reduced motion: static in both.
- Keyboard: replay fully operable; focus visible.
- Touch targets: none under 44 px on a phone.
- Not done: a screen-reader pass with real assistive technology, and a test on a real phone. Both belong at the start of the rebuild.
