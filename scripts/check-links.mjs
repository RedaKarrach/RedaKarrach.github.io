/**
 * Checks every address the built pages point to on this site: links, images,
 * recordings, fonts, stylesheets and scripts must exist in dist/, and an
 * anchor must exist in the page it points to. Outside links are not fetched.
 * Run with `npm run links` after a build.
 */
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const outDir = path.join(process.cwd(), "dist");

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

const exists = (file) =>
  stat(file).then(
    (info) => info.isFile(),
    () => false,
  );

// Addresses in href, src and poster, then each candidate of a srcset.
const single = /\s(?:href|src|poster)="([^"]+)"/g;
const sets = /\ssrcset="([^"]+)"/g;
const ids = /\sid="([^"]+)"/g;

const pages = new Map();
for await (const file of walk(outDir)) {
  if (file.endsWith(".html")) pages.set(file, await readFile(file, "utf8"));
}

const anchorsOf = (html) => new Set([...html.matchAll(ids)].map((match) => match[1]));

async function targetOf(page, address) {
  const [pathPart = "", anchor] = address.split("#");
  const base = pathPart.startsWith("/")
    ? path.join(outDir, pathPart)
    : path.resolve(path.dirname(page), pathPart);
  const file =
    pathPart === "" ? page : pathPart.endsWith("/") ? path.join(base, "index.html") : base;
  return { file, anchor };
}

const problems = [];
let checked = 0;
for (const [page, html] of pages) {
  const name = path.relative(outDir, page);
  const addresses = [
    ...[...html.matchAll(single)].map((match) => match[1]),
    ...[...html.matchAll(sets)].flatMap((match) =>
      match[1].split(",").map((candidate) => candidate.trim().split(/\s+/)[0]),
    ),
  ].filter((address) => !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(address));

  for (const address of new Set(addresses)) {
    checked += 1;
    const { file, anchor } = await targetOf(page, address.replaceAll("&amp;", "&"));
    if (!(await exists(file))) {
      problems.push(`${name}: ${address} does not exist`);
      continue;
    }
    const target = pages.get(file);
    if (anchor && target && !anchorsOf(target).has(anchor)) {
      problems.push(`${name}: ${address} points to an anchor that is not on the page`);
    }
  }
}

if (problems.length > 0) {
  console.error(problems.map((line) => `links: ${line}`).join("\n"));
  process.exit(1);
}
console.log(`links: ${checked} internal addresses checked on ${pages.size} pages, none broken`);
