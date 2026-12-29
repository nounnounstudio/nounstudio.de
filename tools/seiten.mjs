// Baut für jede veröffentlichte oder angekündigte App eine eigene Seite (nounstudio.de/<id>/),
// die Linkseite nounstudio.de/links/ und trägt alles in sitemap.xml ein.
// Aufruf im Repo-Ordner: node tools/seiten.mjs
// Quelle ist allein das APPS-Array in index.html. Nach jeder Änderung an APPS neu laufen lassen.
import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync("index.html", "utf8");
const start = html.indexOf("const APPS = [");
let i = html.indexOf("[", start), depth = 0, end = -1, inStr = null, prev = "";
for (; i < html.length; i++) {
  const c = html[i];
  if (inStr) { if (c === inStr && prev !== "\\") inStr = null; }
  else if (c === '"' || c === "'" || c === "`") inStr = c;
  else if (c === "[") depth++;
  else if (c === "]") { depth--; if (depth === 0) { end = i; break; } }
  prev = prev === "\\" && c === "\\" ? "" : c;
}
const APPS = vm.runInNewContext("(" + html.slice(html.indexOf("[", start), end + 1) + ")");
const SITE = "https://nounstudio.de";
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const isUrl = v => typeof v === "string" && v.startsWith("http");
const heute = new Date().toISOString().slice(0, 10);

const ZAEHLER = `<script>(function(){try{if(!/(^|\\.)nounstudio\\.de$/.test(location.hostname)||navigator.webdriver)return;var h=null;try{var r=document.referrer&&new URL(document.referrer).hostname.replace(/^www\\./,"");if(r&&!/nounstudio\\.de$/.test(r))h=r}catch(e){}var w=Math.min(screen.width,screen.height),u=navigator.userAgent,g=/iPad|Tablet/i.test(u)||(/Android/i.test(u)&&!/Mobile/i.test(u))?"tablet":(/Mobi|iPhone|Android/i.test(u)||w<500)?"handy":"pc",k="sb_publishable_m2CqAk792v-Qwat9qDoL4A_JbUXOFeA";fetch("https://jwufqxwxvplpmgwsstwr.supabase.co/rest/v1/rpc/web_aufruf",{method:"POST",keepalive:true,headers:{apikey:k,Authorization:"Bearer "+k,"Content-Type":"application/json"},body:JSON.stringify({p_seite:SEITE,p_herkunft:h,p_geraet:g,p_sprache:(navigator.language||"").slice(0,5)})}).catch(function(){})}catch(e){}})();</script>`;
const zaehler = seite => ZAEHLER.replace("SEITE", JSON.stringify(seite));

const CSS = `:root{--paper:#f4f3ee;--ink:#14121F;--muted:#5d6068;--line:#d9d7cf;--card:#fff;--accent:#2A3BE8}
@media (prefers-color-scheme:dark){:root{--paper:#14121F;--ink:#f1efe8;--muted:#a5a7ae;--line:#2c2a38;--card:#1c1a29;--accent:#8c96ff}}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--accent)}.wrap{max-width:860px;margin:0 auto;padding:18px}
.top{display:flex;align-items:center;gap:12px;justify-content:space-between;padding:6px 0 18px}
.top a{color:var(--ink);text-decoration:none;font-weight:700}.top .zur{font-weight:500}
.hero{display:flex;gap:18px;align-items:center;margin:8px 0 14px}.hero img{width:96px;height:96px;border-radius:24px;border:1px solid var(--line)}
h1{font-size:2rem;line-height:1.1;margin:0 0 6px}.muted{color:var(--muted)}
.lead{font-size:1.15rem;max-width:62ch}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0}
.b{display:inline-block;padding:12px 18px;border-radius:999px;background:var(--ink);color:var(--paper);text-decoration:none;font-weight:700}
.b.aus{background:none;color:var(--muted);border:1px solid var(--line);font-weight:500}.b.demo{background:#2f6b3a;color:#fff}
.shots{display:flex;gap:10px;overflow-x:auto;padding:6px 0 14px}.shots img{height:420px;max-height:70vh;border-radius:16px;border:1px solid var(--line);flex:none}
.box{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px 20px;margin:16px 0}
.box h2{margin:0 0 8px;font-size:1.2rem}ul{padding-left:20px;margin:0}li{margin:4px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.grid a{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:12px;border:1px solid var(--line);border-radius:16px;background:var(--card);color:var(--ink);text-decoration:none;font-size:.9rem}
.grid img{width:64px;height:64px;border-radius:16px}
footer{color:var(--muted);font-size:.85rem;padding:30px 0}`;

const kopf = ({ title, desc, url, img, extra = "" }) => `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><meta name="robots" content="index, follow">
<meta property="og:type" content="website"><meta property="og:site_name" content="NOUN Studio">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${img}"><meta property="og:locale" content="de_DE">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#14121F">${extra}
<style>${CSS}</style></head><body><div class="wrap">`;
const zurueck = ziel => `<a class="zur" href="${ziel}" onclick="if(document.referrer.indexOf(location.host)>-1&&history.length>1){history.back();return false}">← Zurück</a>`;
const fuss = `<footer>NOUN Studio · Rothenburg ob der Tauber · <a href="/#impressum">Impressum</a> · <a href="/#datenschutz">Datenschutz</a></footer></div>`;

function storeKnoepfe(a) {
  const k = [];
  const pl = { ios: "App Store", android: "Google Play" };
  for (const p of ["ios", "android"]) {
    const v = a.stores?.[p];
    if (isUrl(v)) k.push(`<a class="b" href="${esc(v)}" target="_blank" rel="noopener">Laden im ${p === "ios" ? "App Store" : "Google Play Store"}</a>`);
    else if (v === "soon") k.push(`<span class="b aus">${pl[p]}: kommt bald</span>`);
    else k.push(`<span class="b aus">${pl[p]}: noch nicht erschienen</span>`);
  }
  if (a.demo) k.push(`<a class="b demo" href="${esc(a.demo)}">Im Browser ausprobieren</a>`);
  return k.join("");
}

const seiten = APPS.filter(a => a.status === "live" || a.status === "soon");
const geschrieben = [];
for (const a of seiten) {
  const de = s => (s && typeof s === "object" ? s.de : s) || "";
  const url = `${SITE}/${a.id}/`;
  const img = a.shots ? `${SITE}/shots/${a.id}-1.webp` : `${SITE}/${a.img}`;
  const live = Object.values(a.stores || {}).filter(isUrl);
  const ld = {
    "@context": "https://schema.org", "@type": "SoftwareApplication", name: a.name,
    applicationCategory: /spiel|game|rätsel|puzzle|manager|idle/i.test(de(a.genre)) ? "GameApplication" : "MobileApplication",
    operatingSystem: [isUrl(a.stores?.ios) && "iOS", isUrl(a.stores?.android) && "Android"].filter(Boolean).join(", ") || undefined,
    description: de(a.text), image: img, url,
    author: { "@type": "Organization", name: "NOUN Studio", url: SITE + "/" },
    ...(live.length ? { offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, sameAs: live } : {}),
    ...(a.rating && a.rating.count >= 3 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: a.rating.avg, ratingCount: a.rating.count } } : {})
  };
  const feat = de(a.feat) || [];
  const shots = a.shots ? Array.from({ length: a.shots }, (_, n) => `<img src="/shots/${a.id}-${n + 1}.webp" alt="${esc(a.name)} Screenshot ${n + 1}" loading="lazy" width="194" height="420">`).join("") : "";
  const out = kopf({
    title: `${a.name}: ${de(a.genre)} · NOUN Studio`,
    desc: de(a.text).slice(0, 300),
    url, img,
    extra: `\n<script type="application/ld+json">${JSON.stringify(ld)}</script>`
  }) + `
<div class="top">${zurueck("/#app-" + a.id)}<a href="/">NOUN Studio</a></div>
<div class="hero"><img src="/${a.img}" alt="" width="96" height="96"><div><h1>${esc(a.name)}</h1><div class="muted">${esc(de(a.genre))}</div></div></div>
<p class="lead">${esc(de(a.text))}</p>
<div class="btns">${storeKnoepfe(a)}</div>
${shots ? `<div class="shots">${shots}</div>` : ""}
${feat.length ? `<div class="box"><h2>Das steckt drin</h2><ul>${feat.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div>` : ""}
<div class="box"><h2>Mehr dazu</h2><p style="margin:0">Updates, Fragen und Antworten und alle anderen Apps findest du auf <a href="/#app-${a.id}">nounstudio.de</a>.</p></div>
${fuss}${zaehler("seite/" + a.id)}</body></html>`;
  fs.mkdirSync(a.id, { recursive: true });
  fs.writeFileSync(`${a.id}/index.html`, out);
  geschrieben.push(a.id);
}

// Linkseite für Social-Media-Bios
const liveApps = APPS.filter(a => a.status === "live");
const links = kopf({ title: "NOUN Studio · Alle Apps und Links", desc: "Alle Apps und Spiele von NOUN Studio aus Rothenburg ob der Tauber auf einen Blick.", url: `${SITE}/links/`, img: `${SITE}/og-image.png`, extra: `\n<meta name="robots" content="index, follow">` }) + `
<div style="text-align:center;padding:10px 0 4px"><img src="/icon-512.png" alt="" width="84" height="84" style="border-radius:22px"><h1 style="margin:10px 0 4px">NOUN Studio</h1><p class="muted" style="margin:0">Apps und Spiele aus Rothenburg ob der Tauber</p></div>
<div class="btns" style="justify-content:center"><a class="b" href="/">Zur Webseite</a><a class="b aus" href="/#blog">Blog</a><a class="b aus" href="/#mitmachen">Newsletter und Testen</a></div>
<div class="grid">${liveApps.map(a => `<a href="/${a.id}/"><img src="/${a.img}" alt="" width="64" height="64" loading="lazy">${esc(a.name)}</a>`).join("")}</div>
${fuss}${zaehler("links")}</body></html>`;
fs.mkdirSync("links", { recursive: true });
fs.writeFileSync("links/index.html", links);

// Sitemap
const urls = [["/", "1.0"], ["/links/", "0.6"], ...geschrieben.map(id => [`/${id}/`, "0.8"])];
const demos = APPS.filter(a => a.demo).map(a => [a.demo, "0.5"]);
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls, ...demos].map(([u, p]) => `  <url><loc>${SITE}${u}</loc><lastmod>${heute}</lastmod><priority>${p}</priority></url>`).join("\n")}
</urlset>
`);
console.log(`${geschrieben.length} App-Seiten, links/, sitemap.xml mit ${urls.length + demos.length} Adressen`);
