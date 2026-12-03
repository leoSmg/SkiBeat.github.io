// Erzeugt index.html (DE) und en/index.html aus einer gemeinsamen Vorlage.
// Aufruf vom Ordner website/:  node tools/landing.mjs   (läuft auch unter Windows)
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ic = {
  speed: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/>',
  lift: '<path d="M3 5l18-2"/><path d="M12 4v5"/><rect x="7" y="9" width="10" height="9" rx="2"/><path d="M7 13h10"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
  friends: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14a5 5 0 0 1 5 5"/>',
  stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4a3 3 0 0 0 4 4M16 6h4a3 3 0 0 1-4 4"/><path d="M12 13v4M8 20h8"/>',
  weather: '<path d="M7 17h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 2A3 3 0 0 0 7 17z"/><path d="M8 21l1-2M12 21l1-2M16 21l1-2"/>',
  watch: '<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6V3h6v3M9 18v3h6v-3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};
const mark = '<svg class="mark" viewBox="0 0 100 73" aria-hidden="true"><path d="M12 69.4 42 5.8l16 32.2 12-17.5 20 48.9z"/></svg>';
const gauge = `<div class="gauge" aria-hidden="true"><svg viewBox="0 0 180 180"><path class="track" d="M39.1 140.9A72 72 0 1 1 140.9 140.9" fill="none" stroke-width="9" stroke-linecap="round"/><path class="fill" d="M39.1 140.9A72 72 0 1 1 148.2 47.7" fill="none" stroke-width="9" stroke-linecap="round"/></svg>${mark}</div>`;

const T = {
  de: {
    lang: "de", base: "", title: "SkiBeat – Deine Musik folgt deinem Tempo",
    desc: "SkiBeat macht deine Musik beim Skifahren lauter, je schneller du fährst – und leiser im Lift. Mit Pistenkarte, Freunden, Tages-Statistik, Saison-Rangliste, Wetter und Lawinenlage.",
    nav: [["support/", "Hilfe"], ["en/", "English"]],
    h1: "Deine Musik folgt deinem Tempo.",
    lead: "SkiBeat macht die Musik lauter, je schneller du fährst – und leiser, sobald du im Lift sitzt. Ganz automatisch, mit Apple Music, Spotify oder jeder anderen App.",
    store: "Laden im", soon: "Bald im App Store", more: "So funktioniert’s",
    featH: "Was SkiBeat kann",
    feats: [
      ["speed", "Lautstärke nach Geschwindigkeit", "Du legst die Kurve fest: leise beim Anstehen, laut im Schuss."],
      ["lift", "Leiser im Lift", "SkiBeat erkennt Lifte und regelt die Musik von selbst herunter."],
      ["map", "Karte mit Liften und Pisten", "Alle Skigebiete aus OpenStreetMap, auch offline gespeichert."],
      ["friends", "Freunde auf der Karte", "Nur wenn du willst – und nur für bestätigte Freunde."],
      ["stats", "Tages-Statistik", "Pistenkilometer, Höhenmeter, Liftfahrten und Topspeed. Bleibt auf deinem iPhone."],
      ["trophy", "Saison-Rangliste", "Vergleiche Topspeed und Höhenmeter pro Skigebiet."],
      ["weather", "Wetter und Lawinenlage", "Schnee, Wind und Sicht für dein Skigebiet auf einen Blick."],
      ["watch", "Apple Watch", "Tempo und Musik am Handgelenk."],
    ],
    privH: "Privat von Anfang an",
    priv: "Kein Tracking, keine Werbung, kein Verkauf von Daten. Dein Standortverlauf bleibt auf deinem iPhone. Auch diese Website setzt keine Cookies.",
    priceH: "Preis",
    price: "<strong>rund 2 €</strong> im Monat",
    priceNote: "Monatsabo über deine Apple-ID, jederzeit kündbar. Den genauen Preis siehst du vor dem Kauf im App Store.",
    safety: "Bitte achte immer auf Piste und Umgebung und wähle eine Lautstärke, bei der du andere noch hörst.",
    foot: [["support/", "Hilfe & Kontakt"], ["agb/", "AGB"], ["datenschutz/", "Datenschutz"], ["impressum/", "Impressum"]],
    copy: "Kartendaten © OpenStreetMap-Mitwirkende.",
  },
  en: {
    lang: "en", base: "../", title: "SkiBeat – Your music follows your speed",
    desc: "SkiBeat turns your music up the faster you ski – and down on the lift. With piste map, friends, day stats, season ranking, weather and avalanche info.",
    nav: [["../support/", "Help"], ["../", "Deutsch"]],
    h1: "Your music follows your speed.",
    lead: "SkiBeat turns the music up the faster you ski – and down as soon as you sit on a lift. Fully automatic, with Apple Music, Spotify or any other app.",
    store: "Download on the", soon: "Coming to the App Store", more: "How it works",
    featH: "What SkiBeat does",
    feats: [
      ["speed", "Volume follows speed", "You set the curve: quiet in the queue, loud when you go straight."],
      ["lift", "Quieter on the lift", "SkiBeat detects lifts and turns the music down by itself."],
      ["map", "Map with lifts and pistes", "Every ski area from OpenStreetMap, saved for offline use."],
      ["friends", "Friends on the map", "Only if you want – and only for confirmed friends."],
      ["stats", "Day stats", "Piste kilometres, vertical metres, lift rides and top speed. Stays on your iPhone."],
      ["trophy", "Season ranking", "Compare top speed and vertical per ski area."],
      ["weather", "Weather and avalanche info", "Snow, wind and visibility for your ski area at a glance."],
      ["watch", "Apple Watch", "Speed and music on your wrist."],
    ],
    privH: "Private by design",
    priv: "No tracking, no ads, no selling of data. Your location history stays on your iPhone. This website sets no cookies either.",
    priceH: "Price",
    price: "<strong>about €2</strong> per month",
    priceNote: "Monthly subscription via your Apple ID, cancel any time. You see the exact price in the App Store before you buy.",
    safety: "Always watch the slope and your surroundings, and keep the volume low enough to hear others.",
    foot: [["../support/", "Help & contact"], ["../agb/", "Terms (German)"], ["../datenschutz/", "Privacy (German)"], ["../impressum/", "Imprint"]],
    copy: "Map data © OpenStreetMap contributors.",
  },
};

for (const [key, t] of Object.entries(T)) {
  const html = `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${t.title}</title>
<meta name="description" content="${t.desc}">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.desc}">
<link rel="alternate" hreflang="de" href="${t.base}./">
<link rel="alternate" hreflang="en" href="${t.base}en/">
<link rel="icon" href="${t.base}assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="${t.base}assets/style.css">
</head>
<body>
<div class="wrap">
  <header class="top">
    <a class="brand" href="${t.base}./">${mark}SkiBeat</a>
    <nav class="top">${t.nav.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}</nav>
  </header>
  <main>
    <div class="hero">
      ${gauge}
      <h1>${t.h1}</h1>
      <p class="lead">${t.lead}</p>
      <div class="actions">
        <a id="store" class="badge" href="#" aria-disabled="true"><span><small>${t.store}</small><b data-soon="${t.soon}">App Store</b></span></a>
        <a class="btn ghost" href="#features">${t.more}</a>
      </div>
    </div>
    <section id="features">
      <h2>${t.featH}</h2>
      <ul class="features">
${t.feats.map(([i, b, s]) => `        <li><svg viewBox="0 0 24 24" aria-hidden="true">${ic[i]}</svg><div><b>${b}</b><span>${s}</span></div></li>`).join("\n")}
      </ul>
    </section>
    <section>
      <h2>${t.privH}</h2>
      <ul class="features"><li><svg viewBox="0 0 24 24" aria-hidden="true">${ic.lock}</svg><div><span>${t.priv}</span></div></li></ul>
    </section>
    <section>
      <h2>${t.priceH}</h2>
      <div class="price"><p style="margin:0">${t.price}</p><p class="note" style="margin:8px 0 0">${t.priceNote}</p></div>
      <p class="note">${t.safety}</p>
    </section>
  </main>
  <footer class="bottom">
    ${t.foot.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}
    <p>${t.copy}</p>
  </footer>
</div>
<script src="${t.base}assets/config.js"></script>
<script>
  (function () {
    var c = window.SKIBEAT || {}, s = document.getElementById("store");
    if (c.appStoreURL) { s.href = c.appStoreURL; s.removeAttribute("aria-disabled"); }
    else { var b = s.querySelector("[data-soon]"); b.textContent = b.getAttribute("data-soon"); }
  })();
</script>
</body>
</html>
`;
  const out = key === "de" ? join(root, "index.html") : join(root, "en", "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log("geschrieben:", out);
}
