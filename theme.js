// CJPTV light / dark switcher and clickable logo, shared by every page. Add <script src="theme.js"></script> inside the page head.
(() => {
  const root = document.documentElement;
  // a cookie on .cjptv.in is shared by every subdomain; localStorage is not
  const saved = () => {
    const c = document.cookie.match(/(?:^|; )cj_theme=(light|dark)/);
    if (c) return c[1];
    try { return localStorage.getItem("cj_theme") } catch { return null }
  };
  const save = v => {
    const shared = /(^|\.)cjptv\.in$/.test(location.hostname) ? "; domain=cjptv.in" : "";
    document.cookie = `cj_theme=${v}; path=/; max-age=31536000; SameSite=Lax${shared}`;
    try { localStorage.setItem("cj_theme", v) } catch {}
  };
  const L = "html.light";
  const css = `
#theme{width:38px;height:38px;flex:none;margin:0;padding:0;border:0;border-radius:50%;background:#ffffff1f;cursor:pointer;display:grid;place-items:center}
#theme svg{grid-area:1/1;width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:rotate .45s,scale .45s,opacity .3s}
#theme .moon,${L} #theme .sun{opacity:0;rotate:-90deg;scale:.4}${L} #theme .moon{opacity:1;rotate:0deg;scale:1}
#theme.float{position:fixed;top:12px;right:12px;z-index:50;background:#14110f;box-shadow:0 4px 14px #0005}
.topbar #theme{margin-left:auto}header #theme.end{float:right;margin-top:-6px}

.home-logo{display:inline-block;flex:none;line-height:0;cursor:pointer}
.home-logo.chip{background:#0b0908;border-radius:12px;padding:0 4px}
.home-logo img.added{width:104px;height:46px;object-fit:cover}
/* light theme: all pages */
${L}{background:#faf7f2;color-scheme:light}${L} body{background:#faf7f2!important;color:#1d1613!important}
${L} input,${L} textarea{background:#fff;color:#1d1613;border-color:#e2d6ca}
/* home */
${L} .top,${L} #story,${L} #side{background:#faf7f2}
${L} article,${L} .sk,${L} .tick,${L} #sq{background:#fff}${L} article,${L} nav,${L} .links a{border-color:#e8ded3}${L} article{box-shadow:0 2px 10px #3a1f0a0d}
${L} article.big{color:#fff}${L} .big small{color:#ddd}
${L} small,${L} footer,${L} .lab{color:#6d6058}${L} #story p{color:#2e2520}
${L} nav button,${L} #scats button,${L} #sclose{background:#fff;color:#2a201c;border-color:#e2d6ca}${L} nav button.on,${L} #scats button.on{background:#ff8000;color:#140a00}
${L} .btn,${L} #back{background:#1d1613;color:#fff}${L} header .btn{background:#ff8000;color:#140a00}
${L} article img[src$="logo.png"]{background:#14110f;object-fit:contain}${L} .sponsor img{background:#fff;border-color:#e8ded3}
${L} h3::after{background:linear-gradient(90deg,#ff8000 33%,#cfc3b8 33% 66%,#12a50c 66%)}
${L} .ask-ai{background:linear-gradient(#fff,#fff) padding-box,conic-gradient(from var(--ai-angle),#ff8000,#ffc58a,#12a50c,#ff8000) border-box;color:#1d1613;box-shadow:0 8px 24px #3a1f0a26}
${L} .ask-ai svg{background:#14110f;border-radius:50%}
/* text on the black header and side menu stays white */
${L} header,${L} .sh{color:#fff}${L} header small,${L} .sh small{color:#d8cfc8}
/* bottom bar */
${L} #dock{background:#fffffff0;border-color:#e2d6ca;box-shadow:0 10px 30px #3a1f0a26}${L} #dock>*{color:#5c5049}${L} #dock>.on{color:#140a00}
/* AI page (its top bar stays dark so the logo shows) */
${L} .topbar{background:#0b0908}
${L} .news-ticker{background:#ffffff14}
${L} .hero h1,${L} .hero h1 *{background:none;color:#1d1613;-webkit-text-fill-color:#1d1613}
${L} .hero-subtitle,${L} .input-disclaimer{color:#6d6058}
${L} .hero-logo,${L} .hero-fire-ring::before{filter:drop-shadow(0 0 12px #3a1f0a55)}
${L} .hero-suggestions button,${L} .ai-msg .message-bubble,${L} .input-bar,${L} .attach-btn{background:#fff;color:#1d1613;border-color:#e2d6ca}
${L} .ai-msg .message-bubble strong{color:#000}${L} .ai-msg .message-bubble a{color:#a85400}
${L} .input-area{background:linear-gradient(#faf7f200,#faf7f2 45%)}${L} #userInput{color:#1d1613;background:none}
${L} .sidebar,${L} .modal-box,${L} .about-box,${L} .account-box{background:#fff;color:#1d1613;border-color:#e2d6ca}
${L} .about-btn,${L} .history-item,${L} .new-chat-btn{color:#2a201c}${L} .about-box strong{color:#1d1613}
${L} .modal-box>p,${L} .about-box>p{color:#5c5049}
${L} body>header a{color:#fff}
${L} .hero h1,${L} .hero h1 *{background:none!important;color:#1d1613!important;-webkit-text-fill-color:#1d1613!important;animation:none}
${L} .sidebar:not(.active){box-shadow:none}
/* archive and small pages */
${L} .s{background:#fff;border-color:#e8ded3}${L} main h3,${L} body>p a{color:#a85400!important}
`;
  const style = document.createElement("style");
  style.textContent = css;
  const apply = () => {
    const light = saved() === "light";
    root.classList.toggle("light", light);
    document.getElementById("theme")?.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  };
  // carry over a light choice made before this change
  if (saved() && !/(^|; )cj_theme=/.test(document.cookie)) save(saved());
  apply();
  addEventListener("DOMContentLoaded", () => {
    document.head.append(style); // added last so it wins over each page's own colours
    const b = document.createElement("button");
    b.id = "theme"; b.type = "button";
    b.innerHTML = '<svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></svg><svg class="moon" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
    const lang = document.getElementById("lang"), bar = document.querySelector(".topbar"), head = document.querySelector("body>header");
    if (lang) lang.before(b);
    else if (bar) bar.append(b);
    else if (head) { b.className = "end"; head.append(b) }
    else { b.className = "float"; document.body.append(b) }
    b.onclick = () => {
      const next = root.classList.contains("light") ? "dark" : "light";
      save(next);
      root.classList.toggle("light", next === "light");
      b.setAttribute("aria-label", next === "light" ? "Switch to dark theme" : "Switch to light theme");
    };
    apply();
    addLogo();
  });
  // every page shows the logo, and tapping it opens the home page
  function addLogo() {
    const link = (chip) => {
      const a = document.createElement("a");
      a.href = "/"; a.className = "home-logo" + (chip ? " chip" : ""); a.setAttribute("aria-label", "CJPTV News home");
      return a;
    };
    const picture = () => { const i = new Image(); i.src = "/assets/logo.png"; i.alt = "CJPTV"; i.className = "added"; return i };
    const app = document.querySelector(".app-logo"); // AI page
    if (app) { app.href = "/"; return }
    const head = document.querySelector("header");
    const old = head?.querySelector("img");
    if (old) { // home page: make the existing logos clickable
      document.querySelectorAll("header>img,.sh>img").forEach(img => { const a = link(); img.before(a); a.append(img) });
      return;
    }
    const text = head?.querySelector('a[href="/"]') || document.querySelector('body>p>a[href="/"]');
    const a = link(!head);
    a.append(picture());
    if (text) text.replaceWith(a); // archive and small pages: logo instead of the text link
    else document.body.prepend(a); // newsroom
  }
  addEventListener("pageshow", apply); // keeps the choice right after pressing Back
})();

// Live visitor counter: browsers that have had the site open in the last 150 seconds.
// Needs the "live" Firestore rule.
(() => {
  if (/admin/.test(location.pathname)) return; // don't count the newsroom
  const DB = "projects/cjptv-ai/databases/(default)/documents";
  const call = async (path, body) => {
    const r = await fetch(`https://firestore.googleapis.com/v1/${DB}${path}`, body ? { method: "POST", body: JSON.stringify(body) } : undefined);
    if (!r.ok) throw Error(r.status);
    return r.json();
  };
  const read = k => { try { return localStorage.getItem(k) } catch { return null } };
  const keep = (k, v) => { try { localStorage.setItem(k, v); return true } catch { return false } };
  let box;
  async function update() {
    try {
      let id = read("cj_visitor");
      if (!id) { id = Math.random().toString(36).slice(2) + Date.now().toString(36); keep("cj_visitor", id) }
      // tell the database "I am here now"
      const { commitTime } = await call(":commit", { writes: [{ update: { name: `${DB}/live/${id}`, fields: {} }, updateTransforms: [{ fieldPath: "time", setToServerValue: "REQUEST_TIME" }] }] });
      if (!box) return;
      const count = await call(":runAggregationQuery", { structuredAggregationQuery: {
        structuredQuery: { from: [{ collectionId: "live" }], where: { fieldFilter: { field: { fieldPath: "time" }, op: "GREATER_THAN", value: { timestampValue: new Date(Date.parse(commitTime) - 150000).toISOString() } } } },
        aggregations: [{ alias: "n", count: {} }] } });
      const live = Math.max(1, Number(count[0].result.aggregateFields.n.integerValue));
      box.querySelector(".live b").textContent = live.toLocaleString("en-IN");
      box.hidden = false;
    } catch (e) { console.warn("Visitor count:", e.message) }
  }
  addEventListener("DOMContentLoaded", () => {
    if (!document.querySelector(".input-area")) { // the AI chat page is counted but shows no box
      const style = document.createElement("style");
      style.textContent = `#visitors{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:22px auto 4px;font:13px system-ui,sans-serif}#visitors[hidden]{display:none}
#visitors span{display:flex;align-items:center;gap:7px;padding:8px 14px;border:1px solid #8886;border-radius:22px}#visitors b{font-size:15px}
#visitors i{width:8px;height:8px;border-radius:50%;background:#12a50c;box-shadow:0 0 8px #12a50c}`;
      document.head.append(style);
      box = document.createElement("div");
      box.id = "visitors"; box.hidden = true;
      box.innerHTML = '<span class="live"><i></i><b></b> live now</span>';
      (document.querySelector("footer") || document.body).append(box);
    }
    update();
    setInterval(() => { if (!document.hidden) update() }, 60000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) update() });
  });
})();
// On a subdomain such as ai.cjptv.in, Home links go to the main site
if (/^(?!www\.).+\.cjptv\.in$/.test(location.hostname)) addEventListener("click", e => {
  const a = e.target.closest?.("a[href]");
  if (!a || a.host !== location.host || !/^\/(index\.html)?$/.test(a.pathname)) return;
  e.preventDefault(); e.stopPropagation();
  location.href = "https://cjptv.in/";
}, true);