// Bottom bar and CJPTV logo for every page except the home page
(() => {
  const base = new URL(document.currentScript.src).origin + "/";
  const page = location.pathname.split("/").pop();
  const items = [
    ["", "Home", "M3 11l9-8 9 8M5 10v10h14V10"],
    ["#search", "Search", "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4.5 4.5"],
    ["archive.html", "Archive", "M4 8h16v12H4zM3 4h18v4H3zM10 12h4"],
    ["ai.html", "Ask AI", "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"]
  ];
  const css = document.createElement("style");
  css.textContent = `#cjdock{display:none}.cjlogo{display:inline-block}.cjlogo img{display:block;width:104px!important;height:46px!important;object-fit:cover;margin:0!important;border-radius:0!important}
@media(max-width:700px){#cjdock{display:grid;grid-template-columns:repeat(4,1fr);position:fixed;z-index:6;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));padding:6px;border-radius:24px;background:#14110fee;border:1px solid #2f2822;box-shadow:0 10px 30px #000a;font-family:system-ui,sans-serif}
#cjdock a{display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0;border-radius:18px;color:#cdbcb6;font-size:11px;font-weight:600;text-decoration:none}#cjdock a.on{background:#ff8000;color:#140a00}
#cjdock svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}body{padding-bottom:90px}
body:has(.input-area){padding-bottom:0}.input-area{bottom:78px!important}.chat,#chat{padding-bottom:230px!important}}`;
  css.textContent += `#cjgrab,#cjmore{display:none}
@media(max-width:700px){#cjgrab{display:block;position:fixed;z-index:6;left:50%;translate:-50% 0;bottom:calc(72px + env(safe-area-inset-bottom));width:64px;height:20px;border:0;background:none;padding:0;touch-action:none}
#cjgrab::after{content:"";display:block;width:36px;height:4px;margin:auto;border-radius:4px;background:#ff8000}
#cjmore{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;position:fixed;z-index:6;left:10px;right:10px;bottom:calc(94px + env(safe-area-inset-bottom));padding:10px;border-radius:24px;background:#14110ffa;border:1px solid #2f2822;box-shadow:0 14px 34px #000c;translate:0 30px;opacity:0;visibility:hidden;transition:translate .35s cubic-bezier(.34,1.45,.64,1),opacity .25s,visibility .35s;font-family:system-ui,sans-serif}
#cjmore.up{translate:0 0;opacity:1;visibility:visible}
#cjmore>*{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 2px;border:0;border-radius:16px;background:#1c1815;color:#f4efea;font:600 11px system-ui,sans-serif;text-decoration:none}
body:has(.input-area) #cjmore,body:has(.input-area) #cjgrab{z-index:250}
#cjmore svg{width:21px;height:21px;fill:none;stroke:#ff9a2e;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}}`;
  document.head.append(css);
  let dock = document.getElementById("dock");  // the home page has its own bar
  if (!dock) {
  const nav = document.createElement("nav");
  nav.id = "cjdock";
  nav.innerHTML = items.map(([to, label, d]) => `<a href="${base + to}" class="${to && to === page ? "on" : ""}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${label}</span></a>`).join("");
  document.body.append(nav);
  dock = nav;
  dock.style.touchAction = "none";
  }
  const more = [
    ["about.html", "About", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v6M12 7h.01"],
    ["contact.html", "Contact", "M4 5h16v14H4zM4 7l8 6 8-6"],
    ["editorial.html", "Policy", "M6 3h9l4 4v14H6zM9 12h7M9 16h7"],
    ["https://instagram.com/realcjptv.in", "Instagram", "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M17 7h.01"]
  ];
  const icon = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  const panel = document.createElement("div");
  panel.id = "cjmore";
  panel.innerHTML = more.map(([to, label, d]) => `<a href="${to.startsWith("http") ? to : base + to}">${icon(d)}${label}</a>`).join("")
    + `<button data-do="share">${icon("M12 16V4M7 9l5-5 5 5M5 14v6h14v-6")}Share</button><button data-do="top">${icon("M5 4h14M6 14l6-6 6 6M12 8v12")}Top</button>`;
  const grab = document.createElement("button");
  grab.id = "cjgrab";
  grab.setAttribute("aria-label", "More options");
  grab.setAttribute("aria-expanded", "false");
  document.body.append(panel, grab);
  const open = up => { panel.classList.toggle("up", up); grab.setAttribute("aria-expanded", up); };
  let y = null, x = 0, swiped = false;
  dock.style.userSelect = "none";
  dock.addEventListener("dragstart", e => e.preventDefault());  // links would otherwise hijack the swipe
  for (const el of [dock, grab]) {
    el.addEventListener("pointerdown", e => { y = e.clientY; x = e.clientX; swiped = false; });
    el.addEventListener("click", e => { if (swiped) { e.preventDefault(); e.stopImmediatePropagation(); swiped = false; } }, true);
  }
  addEventListener("pointermove", e => {
    if (y === null) return;
    const dy = e.clientY - y;
    if (Math.abs(dy) > 28 && Math.abs(dy) > Math.abs(e.clientX - x)) { swiped = true; y = null; open(dy < 0); }
  });
  addEventListener("pointerup", () => y = null);
  grab.addEventListener("click", () => open(!panel.classList.contains("up")));
  addEventListener("pointerdown", e => { if (!panel.contains(e.target) && !dock.contains(e.target) && e.target !== grab) open(false); });
  panel.addEventListener("click", e => {
    const act = e.target.closest("[data-do]")?.dataset.do;
    if (act === "top") (document.querySelector(".chat") || window).scrollTo({ top: 0, behavior: "smooth" });
    if (act === "share") navigator.share ? navigator.share({ title: document.title, url: location.href }).catch(() => {}) : window.open("https://wa.me/?text=" + encodeURIComponent(location.href));
    if (act) open(false);
  });

  if (document.querySelector('img[src$="assets/logo.png"]:not([rel])')) return;
  const logo = document.createElement("a");
  logo.className = "cjlogo"; logo.href = base;
  logo.innerHTML = `<img src="${base}assets/logo.png" alt="CJPTV">`;
  const header = document.querySelector("header");
  header ? header.replaceChildren(logo) : document.body.prepend(logo);
})();