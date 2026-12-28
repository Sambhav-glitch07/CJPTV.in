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
  document.head.append(css);
  const nav = document.createElement("nav");
  nav.id = "cjdock";
  nav.innerHTML = items.map(([to, label, d]) => `<a href="${base + to}" class="${to && to === page ? "on" : ""}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${label}</span></a>`).join("");
  document.body.append(nav);
  if (document.querySelector('img[src$="assets/logo.png"]:not([rel])')) return;
  const logo = document.createElement("a");
  logo.className = "cjlogo"; logo.href = base;
  logo.innerHTML = `<img src="${base}assets/logo.png" alt="CJPTV">`;
  const header = document.querySelector("header");
  header ? header.replaceChildren(logo) : document.body.prepend(logo);
})();