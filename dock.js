// Slide-to-switch bottom bar and CJPTV logo for every page
(() => {
  const base = /^(?!www\.).+\.cjptv\.in$/.test(location.hostname) ? "https://cjptv.in/" : new URL(document.currentScript.src).origin + "/";
  // on a subdomain such as archive.cjptv.in the path is just "/", so read the page from the name
  const sub = location.hostname.match(/^(?!www\.)([a-z]+)\.cjptv\.in$/)?.[1];
  const page = location.pathname.split("/").pop() || (sub ? sub + ".html" : "");
  const items = [
    ["", "Home", "M3 11l9-8 9 8M5 10v10h14V10"],
    ["#search", "Search", "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l4.5 4.5"],
    ["archive.html", "Archive", "M4 8h16v12H4zM3 4h18v4H3zM10 12h4"],
    ["ai.html", "Ask AI", "M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"],
    ["about.html", "About", "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v6M12 7h.01"],
    ["contact.html", "Contact", "M4 5h16v14H4zM4 7l8 6 8-6"],
    ["editorial.html", "Policy", "M6 3h9l4 4v14H6zM9 12h7M9 16h7"],
    ["https://instagram.com/realcjptv.in", "Instagram", "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M17 7h.01"]
  ];
  const home = /^((index|politics|world|business|sports|entertainment|technology)\.html)?$/.test(page);
  const current = home ? 0 : Math.max(-1, items.findIndex(i => i[0] === page));
  const css = document.createElement("style");
  css.textContent = `#cjdock,#dock{display:none!important}.cjlogo{display:inline-block}.cjlogo img{display:block;width:104px!important;height:46px!important;object-fit:cover;margin:0!important;border-radius:0!important}
@media(max-width:700px){#cjdock{display:block!important;position:fixed;z-index:6;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));padding:6px 6px 12px;border-radius:24px;background:#14110fee;border:1px solid #2f2822;box-shadow:0 10px 30px #000a;font-family:system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}
.cjview{overflow:hidden}.cjtrack{display:flex;width:200%;position:relative;transition:translate .45s cubic-bezier(.34,1.3,.64,1)}
.cjtrack a{position:relative;z-index:1;width:12.5%;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0;color:#cdbcb6;font-size:11px;font-weight:600;text-decoration:none;-webkit-touch-callout:none}
.cjtrack a.on{color:#140a00}.cjpill{position:absolute;top:0;bottom:0;left:0;width:12.5%;border-radius:18px;background:#ff8000;transition:translate .3s cubic-bezier(.34,1.45,.64,1)}
#cjdock svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.cjdots{position:absolute;left:0;right:0;bottom:3px;display:flex;justify-content:center;gap:5px}.cjdots i{width:5px;height:5px;border-radius:5px;background:#5a504a;transition:width .3s}.cjdots i.on{width:14px;background:#ff8000}
body{padding-bottom:96px}body:has(.input-area){padding-bottom:0}.input-area{bottom:84px!important}.chat,#chat{padding-bottom:236px!important}}`;
  document.head.append(css);
  const nav = document.createElement("nav");
  nav.id = "cjdock";
  nav.setAttribute("aria-label", "Quick links");
  nav.innerHTML = `<div class="cjview"><div class="cjtrack"><span class="cjpill"></span>${items.map(([to, label, d]) => `<a href="${to.startsWith("http") ? to : base + to}" draggable="false"><svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${label}</span></a>`).join("")}</div></div><div class="cjdots"><i></i><i></i></div>`;
  document.body.append(nav);
  const track = nav.querySelector(".cjtrack"), pill = nav.querySelector(".cjpill"), links = [...nav.querySelectorAll("a")];
  let sheet = 0, sel = current, down = false, armed = true, turned = false;
  const select = i => {
    sel = i;
    pill.style.opacity = i < 0 ? 0 : 1;
    pill.style.translate = `${Math.max(i, 0) * 100}% 0`;
    links.forEach((a, n) => a.classList.toggle("on", n === i));
  };
  const show = n => {
    sheet = n;
    track.style.translate = `${-n * 50}% 0`;
    nav.querySelectorAll(".cjdots i").forEach((dot, k) => dot.classList.toggle("on", k === n));
  };
  const reset = () => { show(current > 3 ? 1 : 0); select(current); };
  const move = e => {
    const r = nav.getBoundingClientRect(), f = (e.clientX - r.left) / r.width;
    // sliding to the edge of the bar turns to the other set of buttons
    if (armed && ((f > .93 && sheet === 0) || (f < .07 && sheet === 1))) { show(1 - sheet); armed = false; turned = true; }
    if (f > .15 && f < .85) { armed = true; turned = false; }
    // just after turning, nothing is picked, so lifting the finger opens nothing
    select(turned ? -1 : sheet * 4 + Math.min(3, Math.max(0, Math.floor(f * 4))));
  };
  nav.addEventListener("pointerdown", e => {
    down = true;
    const r = nav.getBoundingClientRect(), f = (e.clientX - r.left) / r.width;
    armed = sheet === 0 ? f <= .93 : f >= .07;
    turned = false;
    nav.setPointerCapture(e.pointerId);
    select(sheet * 4 + Math.min(3, Math.max(0, Math.floor(f * 4))));
  });
  nav.addEventListener("pointermove", e => { if (down) move(e); });
  nav.addEventListener("pointercancel", () => { down = false; reset(); });
  nav.addEventListener("pointerup", e => {
    if (!down) return;
    down = false;
    const r = nav.getBoundingClientRect();
    if (e.clientY < r.top - 40) return reset();
    if (turned) return select(current);  // keep the new set of buttons on screen
    go(sel);
  });
  const go = i => {
    if (i === 1 && home) { document.getElementById("dfind")?.click(); return setTimeout(reset, 300); }
    if (i === current) return reset();
    setTimeout(() => location.href = links[i].href, 180);
  };
  // taps are handled above; this keeps keyboard use working
  links.forEach((a, i) => a.addEventListener("click", e => { e.preventDefault(); if (e.detail === 0) go(i); }));
  links.forEach((a, i) => a.addEventListener("focus", () => { if (!down) show(i > 3 ? 1 : 0); }));
  addEventListener("pageshow", reset);
  reset();
  if (document.querySelector('img[src$="assets/logo.png"]:not([rel])')) return;
  const logo = document.createElement("a");
  logo.className = "cjlogo"; logo.href = base;
  logo.innerHTML = `<img src="${base}assets/logo.png" alt="CJPTV">`;
  const header = document.querySelector("header");
  header ? header.replaceChildren(logo) : document.body.prepend(logo);
})();