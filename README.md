# redakarrach.github.io

The portfolio of Mohamed Reda Karrach, a cybersecurity engineering student in Casablanca.
Live at <https://redakarrach.github.io>, in French (`/`) and English (`/en/`).

![The home page: the identity block and the replay of an attack on the lab](docs/screenshot.webp)

## What is on it

- **The Replay**: one attack on the SkyLoop lab, a leaked AWS key, told in five steps with what the
  defense did at each one.
- **Four project pages** under `/work/`, each laid out as a case file: the problem, what was built,
  the attack path with the rule that caught each step, the evidence, the results and the limits.
- **An index** of the other projects, a **coverage matrix** of MITRE ATT&CK techniques where every
  cell links to its evidence, the path so far, and a contact block.
- **How this site is built** at `/colophon/`: the security policy, the budgets and the last measured
  scores.

## How it is built

A static site made with [Astro](https://astro.build) and strict TypeScript, deployed to GitHub Pages
by GitHub Actions. Every page is HTML written at build time and reads without JavaScript. The
interactive parts (the replay, the project filter, the coverage matrix, the image zoom, the
recordings) are small plain TypeScript modules in `src/islands/`. The terminal is an extra that is
downloaded only when a visitor opens it.

```
src/content/     the copy, typed, in French and English, checked by a schema at build time
src/components/  the page parts
src/islands/     the scripts of the interactive parts
src/layouts/     the page shell: metadata, link-preview image, language links
src/pages/       the routes, French at the root and English under /en/
src/styles/      the stylesheets
scripts/         build and measurement scripts
tests/           Playwright tests
```

The content is checked when the site is built. A missing translation, an image that does not exist
or an internal link that leads nowhere stops the build.

## Commands

Node 22.12 or later.

| Command             | What it does                                                                |
| ------------------- | --------------------------------------------------------------------------- |
| `npm ci`            | Installs the dependencies                                                   |
| `npm run dev`       | Starts the development server                                               |
| `npm run build`     | Builds the site into `dist/` and writes the security policy into every page |
| `npm run serve`     | Serves `dist/` the way GitHub Pages does, on port 4321                      |
| `npm test`          | Runs the Playwright tests in Chromium, Firefox and WebKit, against `dist/`  |
| `npm run budgets`   | Measures the built site with Lighthouse and fails when a budget is exceeded |
| `npm run links`     | Checks every internal link, image and anchor of the built pages             |
| `npm run typecheck` | Type-checks the Astro and TypeScript files                                  |
| `npm run lint`      | Runs ESLint                                                                 |
| `npm run format`    | Formats the files with Prettier                                             |

The first time, install the test browsers with `npx playwright install chromium firefox webkit`.

Four scripts prepare files that are committed, and only need to run when their sources change:
`npm run fonts` (subsets the fonts and computes the fallback metrics), `npm run icons` (favicon
files), `npm run evidence` (masks and converts the SkyLoop screenshots) and `npm run media`
(converts the screen recordings to MP4 and WebM and picks their posters). The last two read raw
files from `.raw-shots/` and `.raw-media/`, which are never committed.

## Security

- **Content Security Policy.** GitHub Pages cannot send HTTP headers, so `scripts/postbuild.mjs`
  writes the policy as a `<meta>` tag into every page, with a SHA-256 hash for each inline script of
  that page. There is no `unsafe-inline`. The directives are in `src/content/csp.json`. A `<meta>`
  policy cannot carry `frame-ancestors` or `report-uri`.
- **No third-party request.** Fonts, images, recordings and scripts are served from the site itself.
  There is no analytics and no cookie. The build fails if a page loads anything from another domain.
- **Reporting.** Contacts are in [`/.well-known/security.txt`](public/.well-known/security.txt).
  Renew its `Expires` date before it passes: the build fails once it has.

## Budgets

The budgets are in `src/content/budgets.json` and block a release when exceeded: Lighthouse mobile
performance of at least 95, accessibility, best practices and SEO at 100, limits on LCP, CLS and
blocking time, on the JavaScript and the bytes loaded before any scroll, on the work a page does at
rest, and on the length of the home page. `npm run budgets` writes what it measured to
`src/content/scores.json`, which `/colophon/` prints.

## Addresses that must not change

`/`, `/cv/Karrach_CV.pdf` and `/.well-known/security.txt` are on CVs and applications already sent.
The old anchors (`#tools`, `#labs`, `#coverage`, `#path`, `#contact`, `#tool-…`) still land on the
right section.

Other repositories publish on this same domain, at `/loot/`, `/keyleak/`, `/trailhound/`,
`/detforge/`, `/taintline/`, `/mcpot/`, `/footprint/`, `/redbench/`, `/URLPhishingDetector/` and
`/AI-For-Packet-Classification/`, among others. Never create a route or a folder with one of those
names here: project pages live under `/work/`. The content check refuses a first path segment that
is on that list.

## Deployment

A push to `main` runs `.github/workflows/pages.yml`: type-check, build, link check, budgets, then
the deployment to GitHub Pages. Pull requests run `.github/workflows/ci.yml`, which also runs the
tests in three browsers and `npm audit`.

## Design

The design decisions are recorded in [`design/DESIGN.md`](design/DESIGN.md).

## Licences

The typefaces, Bricolage Grotesque and Martian Mono, are under the SIL Open Font License; their
licence files are in `assets/fonts/`. Logos belong to their owners and are shown only to name the
tools used.
