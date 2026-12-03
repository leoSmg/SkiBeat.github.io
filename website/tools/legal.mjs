// Erzeugt agb/, datenschutz/ und impressum/ aus SkiBeat/Legal/*.txt (eine Quelle für App und Website).
// Platzhalter in [eckigen Klammern] bleiben sichtbar und werden markiert.
// Aufruf vom Ordner website/:  node tools/legal.mjs   (läuft auch unter Windows)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "..", "SkiBeat", "Legal");
const docs = [
  { file: "agb", title: "Allgemeine Geschäftsbedingungen", short: "AGB" },
  { file: "datenschutz", title: "Datenschutzerklärung", short: "Datenschutz", extra: join(root, "legal-src", "datenschutz-website.txt") },
  { file: "impressum", title: "Impressum", short: "Impressum" },
];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const fmt = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>')
  .replace(/\b(reportaproblem\.apple\.com)\b/g, '<a href="https://$1">$1</a>');
const heading = /^\d+[a-z]?\.\s+\S.{0,60}$/;
const mark = '<svg class="mark" viewBox="0 0 100 73" aria-hidden="true"><path d="M12 69.4 42 5.8l16 32.2 12-17.5 20 48.9z"/></svg>';

for (const d of docs) {
  let text = readFileSync(join(src, d.file + ".txt"), "utf8").replace(/\r\n/g, "\n");
  if (d.extra && existsSync(d.extra)) text = text.trimEnd() + "\n\n" + readFileSync(d.extra, "utf8");
  const lines = text.split("\n");
  const body = [];
  let i = 0;
  if (/^ENTWURF/.test(lines[0])) body.push(`<p class="draft">${fmt(lines[i++])}</p>`);
  let block = [];
  const flush = () => { if (block.length) body.push(`<p>${block.join("<br>")}</p>`); block = []; };
  const numbered = lines.some((l) => heading.test(l));
  for (; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l) { flush(); continue; }
    if (/^Stand:/.test(l)) { flush(); body.push(`<p class="note">${fmt(l)}</p>`); continue; }
    if (numbered && heading.test(l) && !/[.:]$/.test(l)) { flush(); body.push(`<h2>${fmt(l)}</h2>`); continue; }
    if (numbered) { flush(); body.push(`<p>${fmt(l)}</p>`); } else block.push(fmt(l));
  }
  flush();
  const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${d.short} – SkiBeat</title>
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<link rel="icon" href="../assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="../assets/style.css">
</head>
<body>
<!-- Automatisch erzeugt aus SkiBeat/Legal/${d.file}.txt mit tools/legal.mjs – nicht von Hand ändern. -->
<div class="wrap">
  <header class="top">
    <a class="brand" href="../">${mark}SkiBeat</a>
    <nav class="top"><a href="../support/">Hilfe</a></nav>
  </header>
  <main class="legal">
    <h1>${d.title}</h1>
    ${body.join("\n    ")}
  </main>
  <footer class="bottom">
    <a href="../">Start</a><a href="../support/">Hilfe &amp; Kontakt</a><a href="../agb/">AGB</a><a href="../datenschutz/">Datenschutz</a><a href="../impressum/">Impressum</a>
  </footer>
</div>
</body>
</html>
`;
  mkdirSync(join(root, d.file), { recursive: true });
  writeFileSync(join(root, d.file, "index.html"), html);
  console.log("geschrieben:", d.file + "/index.html");
}
