// Server-rendered story pages so Google can index Hindi and English separately.
//   /hi/news/ID   /en/news/ID   /stories-sitemap.xml
const SITE = "https://cjptv.in";
const DB = "https://firestore.googleapis.com/v1/projects/cjptv-ai/databases/(default)/documents/articles";
const IMG = "https://cjptv-backendv3.vercel.app/api/share?img=1&id=";

const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const url = (lang, id) => `${SITE}/${lang}/news/${id}`;

function story(doc) {
  const f = doc.fields || {}, v = k => (f[k]?.stringValue || "").trim();
  const main = { title: v("title"), body: v("body") };
  const english = { title: v("title_en"), body: v("body_en") };
  const versions = {};
  // The main box is Hindi if it has Devanagari letters, otherwise English
  if (/[\u0900-\u097F]/.test(main.title + main.body)) versions.hi = main;
  else versions.en = main;
  if (english.title && english.body) versions.en = english;
  return {
    id: doc.name.split("/").pop(), versions,
    author: v("author") || "CJPTV", tags: v("tags"), video: v("video"),
    time: Number(f.time?.integerValue || f.time?.doubleValue || 0)
  };
}

const alternates = s => Object.keys(s.versions).map(l => [l, url(l, s.id)])
  .concat([["x-default", url(s.versions.hi ? "hi" : "en", s.id)]]);

function page(s, lang) {
  const n = s.versions[lang], hi = lang === "hi", other = hi ? "en" : "hi";
  const desc = n.body.replace(/\s+/g, " ").slice(0, 160);
  const date = s.time ? new Date(s.time).toISOString() : "";
  const shown = s.time ? new Date(s.time).toLocaleDateString(hi ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }) : "";
  const image = IMG + s.id;
  const ld = JSON.stringify({
    "@context": "https://schema.org", "@type": "NewsArticle", headline: n.title, inLanguage: lang,
    image: [image], datePublished: date || undefined, author: { "@type": "Person", name: s.author },
    publisher: { "@type": "Organization", name: "CJPTV News", logo: { "@type": "ImageObject", url: SITE + "/assets/logo.png" } },
    mainEntityOfPage: url(lang, s.id)
  }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(n.title)} | CJPTV News</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url(lang, s.id)}">
${alternates(s).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${u}">`).join("\n")}
<meta property="og:type" content="article"><meta property="og:title" content="${esc(n.title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(image)}"><meta property="og:url" content="${url(lang, s.id)}">
<link rel="icon" href="/favicon.png">
<script src="/theme.js"></script>
<script type="application/ld+json">${ld}</script>
<style>body{margin:0;background:#0d0908;color:#f7f0ed;font:17px/1.7 system-ui,"Noto Sans Devanagari",sans-serif}main{max-width:720px;margin:auto;padding:16px}a{color:#ff8a5c}img{max-width:100%;border-radius:16px}h1{line-height:1.35}.body{white-space:pre-line}.top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.logo{display:flex;align-items:center;gap:8px;font-weight:800}.logo img{width:104px;height:46px;object-fit:cover;border-radius:0}</style></head>
<body><main>
<p class="top"><a class="logo app-logo" href="/"><img src="/assets/logo.png" alt="CJPTV News" width="104" height="46"></a>${s.versions[other] ? ` · <a href="${url(other, s.id)}" hreflang="${other}">${hi ? "Read in English" : "हिन्दी में पढ़ें"}</a>` : ""}</p>
<article><h1>${esc(n.title)}</h1><small>${esc(s.author)} · ${esc(shown)}</small>
<p><img src="${esc(image)}" alt="" onerror="this.remove()"></p>
<div class="body">${esc(n.body)}</div>
${/^https:\/\//.test(s.video) ? `<p><a href="${esc(s.video)}" rel="noopener">${hi ? "वीडियो देखें" : "Watch video"}</a></p>` : ""}
<p><b>${esc(s.tags)}</b></p></article>
</main></body></html>`;
}

function sitemap(stories) {
  const rows = stories.flatMap(s => Object.keys(s.versions).map(l => `<url><loc>${url(l, s.id)}</loc>${s.time ? `<lastmod>${new Date(s.time).toISOString()}</lastmod>` : ""}${alternates(s).map(([a, u]) => `<xhtml:link rel="alternate" hreflang="${a}" href="${u}"/>`).join("")}</url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${rows.join("\n")}
</urlset>`;
}

module.exports = async (req, res) => {
  const { id = "", lang = "", sitemap: wantMap } = req.query;
  const send = (code, type, text) => { res.statusCode = code; res.setHeader("Content-Type", type + "; charset=utf-8"); res.end(text); };
  try {
    if (wantMap) {
      const r = await fetch(`${DB}?pageSize=200&orderBy=time%20desc&mask.fieldPaths=title&mask.fieldPaths=body&mask.fieldPaths=title_en&mask.fieldPaths=body_en&mask.fieldPaths=time`);
      if (!r.ok) throw Error(r.status);
      res.setHeader("Cache-Control", "s-maxage=600");
      return send(200, "application/xml", sitemap(((await r.json()).documents || []).map(story)));
    }
    if (!/^[\w-]{1,100}$/.test(id) || !/^(hi|en)$/.test(lang)) return send(404, "text/plain", "Not found");
    const r = await fetch(`${DB}/${id}`);
    if (r.status === 404) return send(404, "text/plain", "Story not found");
    if (!r.ok) throw Error(r.status);
    const s = story(await r.json());
    if (!s.versions[lang]) { res.setHeader("Location", url(lang === "hi" ? "en" : "hi", id)); return send(302, "text/plain", ""); }
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    send(200, "text/html", page(s, lang));
  } catch (e) {
    console.error(e);
    send(503, "text/plain", "Please try again shortly");
  }
};