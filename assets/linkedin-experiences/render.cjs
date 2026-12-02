// Renders one project sheet per Mazarine client (1600x1000 JPEG) from sheets.json,
// in the style of the portfolio site (dark terminal palette, JetBrains Mono + Inter).
// Usage: node assets/linkedin-experiences/render.cjs [slug]
// Needs Playwright (PLAYWRIGHT_PATH or the ai-prefill-studio project) and Google Chrome.
const fs = require("fs");
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "/Users/arnaudbreton/Digital_projects/ai-prefill-studio/node_modules/playwright");

const DIR = __dirname;
const OUT = path.join(DIR, "out");
const data = JSON.parse(fs.readFileSync(path.join(DIR, "sheets.json"), "utf8"));
const only = process.argv[2];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Values still to be supplied show up in amber so they can't be missed.
const TODO = { BUDGET: "à compléter", PERIOD: "à compléter", DURATION: "à compléter", TODO: "à compléter" };
const val = (s) => (TODO[s] ? `<span class="todo">${TODO[s]}</span>` : esc(s));

const ICONS = {
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  euro: '<path d="M4 10h12M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/>',
  cycle: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  building: '<path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 9h1M14 9h1M9 13h1M14 13h1M9 17h1M14 17h1"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'
};
const icon = (name, cls = "ic") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

function html(it) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--bg:#0a0b0c;--panel:#14171a;--panel2:#191d21;--border:#2a2f34;--soft:#1f2327;--text:#e9e6dc;--dim:#8b9298;--faint:#565c62;--accent:#3ddc84;--amber:#ffb454}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;height:1000px;overflow:hidden;background:var(--bg);color:var(--text);font:400 19px/1.45 Inter,sans-serif;position:relative;
  background-image:linear-gradient(rgba(255,255,255,.022) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.022) 1px,transparent 1px);background-size:40px 40px}
.mono{font-family:"JetBrains Mono",monospace}
.ic{width:22px;height:22px;flex:none}
.top{position:absolute;left:64px;right:64px;top:34px;display:flex;justify-content:space-between;align-items:center;font:500 15px "JetBrains Mono",monospace;letter-spacing:.12em;color:var(--dim);text-transform:uppercase}
.top b{color:var(--text);font-weight:700}.top .acc{color:var(--accent)}
.dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--accent);box-shadow:0 0 10px var(--accent);margin-right:10px;vertical-align:1px}
.head{position:absolute;left:64px;right:64px;top:92px;padding-top:26px;border-top:1px solid var(--border)}
.kicker{display:inline-flex;align-items:center;gap:10px;font:500 14px "JetBrains Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);border:1px solid #2a9d63;padding:7px 14px;border-radius:3px;background:rgba(61,220,132,.06)}
.kicker .ic{width:17px;height:17px}
h1{font:700 60px/1.05 "JetBrains Mono",monospace;letter-spacing:-.01em;margin-top:18px}
.project{font:600 25px/1.3 Inter,sans-serif;color:var(--text);margin-top:10px}
.pitch{font-size:19.5px;line-height:1.5;color:var(--dim);margin-top:12px;max-width:1180px}
.role{position:absolute;right:0;top:26px;text-align:right;font:500 14px "JetBrains Mono",monospace;letter-spacing:.1em;color:var(--dim);text-transform:uppercase}
.role span{display:flex;align-items:center;justify-content:flex-end;gap:8px;color:var(--amber);font-size:15px;margin-bottom:6px}
.role .ic{width:18px;height:18px}
.kpis{position:absolute;left:64px;right:64px;top:428px;display:grid;gap:16px}
.kpi{background:var(--panel);border:1px solid var(--border);border-radius:3px;padding:18px 20px;display:flex;gap:16px;align-items:center}
.kpi .badge{width:52px;height:52px;border-radius:3px;display:grid;place-items:center;background:rgba(61,220,132,.08);border:1px solid #2a9d63;color:var(--accent);flex:none}
.kpi .badge .ic{width:26px;height:26px}
.kpi b{display:block;font:700 34px/1 "JetBrains Mono",monospace;color:var(--text)}
.kpi small{display:block;font-size:15.5px;line-height:1.3;color:var(--dim);margin-top:6px}
.todo{color:var(--amber);font-size:22px}
.cols{position:absolute;left:64px;right:64px;top:572px;display:grid;grid-template-columns:1fr 1fr;gap:16px}
.col{background:var(--panel);border:1px solid var(--border);border-radius:3px;padding:20px 24px}
.col h2{display:flex;align-items:center;gap:10px;font:700 15px "JetBrains Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--text);padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid var(--soft)}
.col h2 .ic{color:var(--accent);width:20px;height:20px}
.col h2 em{font-style:normal;color:var(--accent)}
ul{list-style:none;display:grid;gap:7px}
li{position:relative;padding-left:24px;font-size:17px;line-height:1.38;color:var(--text)}
li:before{content:">";position:absolute;left:0;top:0;font:700 16px/1.45 "JetBrains Mono",monospace;color:var(--accent)}
.chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:14px}
.chip{font:500 13.5px "JetBrains Mono",monospace;color:var(--text);background:var(--panel2);border:1px solid var(--border);border-radius:3px;padding:4px 9px}
.chip.hl{color:var(--accent);border-color:#2a9d63;background:rgba(61,220,132,.06)}
.foot{position:absolute;left:64px;right:64px;bottom:26px;display:flex;justify-content:space-between;align-items:center;font:500 14px "JetBrains Mono",monospace;letter-spacing:.06em;color:var(--dim)}
.foot b{color:var(--text)}
.foot .lnk{display:flex;align-items:center;gap:8px;color:var(--accent)}
.foot .lnk .ic{width:17px;height:17px}
</style></head><body>
<div class="top"><span><b>ARNAUD.BRETON</b> // ${esc(it.label || "RÉFÉRENCE CLIENT")} · <span class="acc">${esc(it.code)}</span></span><span><span class="dot"></span>${esc(it.agency || data.agency)}${it.period ? " · " + val(it.period) : ""}</span></div>
<div class="head">
  <div class="role"><span>${icon("briefcase")}${esc(it.role)}</span></div>
  <div class="kicker">${icon("target")}${esc(it.sector)}</div>
  <h1>${esc(it.client)}</h1>
  <div class="project">${esc(it.project)}</div>
  <p class="pitch">${esc(it.pitch)}</p>
</div>
<div class="kpis" style="grid-template-columns:repeat(${it.kpis.length},1fr)">${it.kpis.map((k) => `<div class="kpi"><div class="badge">${icon(k.icon)}</div><div><b>${val(k.value)}</b><small>${esc(k.label)}</small></div></div>`).join("")}</div>
<div class="cols">
  <div class="col"><h2>${icon("flag")}<em>//</em> Gestion de projet</h2><ul>${it.management.map((m) => `<li>${val(m)}</li>`).join("")}</ul>
    <div class="chips">${it.highlights.map((h) => `<span class="chip hl">${esc(h)}</span>`).join("")}</div></div>
  <div class="col"><h2>${icon("code")}<em>//</em> Orientation technique</h2><ul>${it.tech.map((m) => `<li>${val(m)}</li>`).join("")}</ul>
    <div class="chips">${it.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div></div>
</div>
<div class="foot"><span><b>${esc(data.author)}</b> · Directeur de projets techniques digitaux</span><span class="lnk">${icon("link")}${esc(it.link)}</span></div>
</body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: "chrome" });
  for (const it of data.items.filter((i) => !only || i.slug === only)) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 });
    await page.setContent(html(it), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // Warn when a block runs past the bottom of the sheet.
    const over = await page.evaluate(() => [...document.querySelectorAll(".cols .col, .head")].some((e) => e.getBoundingClientRect().bottom > 960));
    if (over) console.warn(`Warning (${it.slug}): content runs too low`);
    await page.screenshot({ path: path.join(OUT, `${it.slug}.jpg`), type: "jpeg", quality: 90 });
    await page.close();
    console.log("ok " + it.slug);
  }
  await browser.close();
})();
