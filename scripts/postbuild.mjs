/**
 * Runs after `astro build`, on the pages in dist/.
 *  1. Writes a Content-Security-Policy <meta> tag into every page, with a
 *     SHA-256 hash for each inline script of that page. GitHub Pages cannot
 *     send HTTP headers. The directives are in src/content/csp.json, which the
 *     "How this site is built" page prints too.
 *  2. Writes .nojekyll, so GitHub Pages serves the files as they are.
 *  3. Stops the build when a page loads a script, stylesheet, font, image or
 *     video from another domain, carries an inline style, prints an em dash,
 *     or when security.txt has expired.
 */
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "dist");
const directives = JSON.parse(
  await readFile(path.join(root, "src", "content", "csp.json"), "utf8"),
);
const problems = [];

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

// Inline scripts the browser will run: no src, and not a data block such as JSON-LD.
const inlineScript =
  /<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/gi;
// Anything a page loads by itself from an address that starts with a scheme or "//".
const loadedElsewhere =
  /<(?:script|img|source|video|audio|iframe|embed|object)\b[^>]*\bsrc="(?:https?:)?\/\/[^"]*"[^>]*>|<link\b(?=[^>]*\brel="(?:stylesheet|preload|modulepreload|prefetch|icon|apple-touch-icon|manifest)")[^>]*\bhref="(?:https?:)?\/\/[^"]*"[^>]*>/gi;

function policyFor(html) {
  const hashes = [...html.matchAll(inlineScript)]
    .map((match) => match[1])
    .filter((code) => code.trim() !== "")
    .map((code) => `'sha256-${createHash("sha256").update(code, "utf8").digest("base64")}'`);
  const unique = [...new Set(hashes)].sort().join(" ");
  return directives.map((line) => line.replace("{hashes}", unique).trim()).join("; ");
}

let pages = 0;
for await (const file of walk(outDir)) {
  if (!file.endsWith(".html")) continue;
  const html = await readFile(file, "utf8");
  const name = path.relative(outDir, file);

  const outside = html.match(loadedElsewhere) ?? [];
  if (outside.length > 0) problems.push(`${name}: loads from another domain: ${outside.join(" ")}`);
  if (/\sstyle="/.test(html) || /<style[\s>]/.test(html)) problems.push(`${name}: inline style`);
  const visible = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
  if (visible.includes("\u2014")) problems.push(`${name}: em dash in the copy`);
  if (!html.includes("<head>")) problems.push(`${name}: no <head>`);

  const meta = `<meta http-equiv="Content-Security-Policy" content="${policyFor(html)}">`;
  await writeFile(file, html.replace("<head>", `<head>${meta}`));
  pages += 1;
}

await writeFile(path.join(outDir, ".nojekyll"), "");

const securityTxt = await readFile(path.join(outDir, ".well-known", "security.txt"), "utf8");
const expires = securityTxt.match(/^Expires:\s*(.+)$/m)?.[1];
if (!expires || new Date(expires).getTime() < Date.now()) {
  problems.push(`security.txt: Expires is missing or in the past (${expires})`);
}

if (problems.length > 0) {
  console.error(problems.map((line) => `postbuild: ${line}`).join("\n"));
  process.exit(1);
}
console.log(`postbuild: policy written into ${pages} pages, .nojekyll written, checks passed`);
