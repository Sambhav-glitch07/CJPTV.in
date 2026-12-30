// News notification toggle (home page side menu)
import { auth } from "./firebase.js";
import { getMessaging, getToken, deleteToken, isSupported } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-messaging.js";

// Firebase console > Project settings > Cloud Messaging > Web Push certificates
const VAPID_KEY = "BOfvuJni6dXATswpq1orMc1hnzRqdn8CerQFhKMsJuGfkONALq5wDuGNhc7BN7oB22Xnh5tWhzHh-sIq2CE2jlc";

const row = document.getElementById("notifyrow"), box = document.getElementById("notify"), note = document.getElementById("notifymsg");
const read = () => { try { return localStorage.getItem("cj_push") === "1" } catch { return false } };
const keep = on => { try { localStorage.setItem("cj_push", on ? "1" : "0") } catch {} };
const server = async (action, token) => {
  const r = await fetch("/api/notify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, token }) });
  if (!r.ok) throw Error("Server error " + r.status);
};

async function change(on) {
  const messaging = getMessaging(auth.app);
  const serviceWorkerRegistration = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const token = await getToken(messaging, { vapidKey: VAPID_KEY, serviceWorkerRegistration });
  await server(on ? "on" : "off", token);
  if (!on) await deleteToken(messaging);
  keep(on);
}

// A gentle invitation: the browser's own popup appears only after the reader taps "Turn on"
const snoozed = () => { try { return Date.now() - Number(localStorage.getItem("cj_push_later")) < 30 * 86400000 } catch { return false } };
const snooze = () => { try { localStorage.setItem("cj_push_later", Date.now()) } catch {} };

function invite() {
  // wait if the reader is in the menu or reading a story
  if (document.hidden || !document.getElementById("story").hidden || document.getElementById("menu").getAttribute("aria-expanded") === "true") return setTimeout(invite, 8000);
  if (box.checked || Notification.permission !== "default") return;
  let hi = false;
  try { hi = localStorage.getItem("cj_lang") === "hi" } catch {}
  const T = (en, h) => hi ? h : en;
  const style = document.createElement("style");
  style.textContent = `#cjask{position:fixed;z-index:6;left:18px;bottom:18px;width:340px;box-sizing:border-box;padding:18px;border-radius:22px;background:#14110ff5;color:#f4efea;border:1px solid #ff800055;box-shadow:0 18px 45px #0007;font:14px/1.45 system-ui,sans-serif;animation:cjup .5s cubic-bezier(.2,1.2,.4,1)}
#cjask .head{display:flex;gap:13px;align-items:center}#cjask .bell{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,#ff8000,#ffb257)}
#cjask svg{width:23px;height:23px;fill:none;stroke:#140a00;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#cjask b{display:block;font-size:16px}#cjask .head span span{opacity:.72}
#cjask .acts{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}#cjask button{margin:0;padding:10px 18px;border:0;border-radius:22px;font:700 14px system-ui,sans-serif;cursor:pointer;background:none;color:inherit}
#cjask .yes{background:#ff8000;color:#140a00}html.light #cjask{background:#fffffff7;color:#1d1613;box-shadow:0 18px 45px #3a1f0a33}
@keyframes cjup{from{opacity:0;translate:0 24px}}@media(prefers-reduced-motion:reduce){#cjask{animation:none}}
@media(max-width:700px){#cjask{left:12px;right:12px;width:auto;bottom:calc(152px + env(safe-area-inset-bottom))}}`;
  const card = document.createElement("aside");
  card.id = "cjask";
  card.setAttribute("aria-label", T("News notifications", "समाचार सूचनाएँ"));
  card.innerHTML = `<div class="head"><span class="bell"><svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/></svg></span><span><b>${T("Stay in the loop", "हर खबर से जुड़े रहें")}</b><span>${T("Get an alert when CJPTV publishes a new story.", "CJPTV की नई खबर आते ही सूचना पाएँ।")}</span></span></div><div class="acts"><button type="button" class="no">${T("Not now", "अभी नहीं")}</button><button type="button" class="yes">${T("Turn on", "चालू करें")}</button></div>`;
  card.querySelector(".no").onclick = () => { snooze(); card.remove() };
  card.querySelector(".yes").onclick = () => { snooze(); card.remove(); box.checked = true; box.onchange() };
  document.head.append(style);
  document.body.append(card);
}

if (await isSupported().catch(() => false)) {
  row.hidden = false;
  box.checked = read() && Notification.permission === "granted";
  if (box.checked) change(true).catch(console.warn); // tokens can change, so refresh on each visit
  if (!read() && Notification.permission === "default" && !snoozed()) setTimeout(invite, 8000);
  box.onchange = async () => {
    const on = box.checked;
    box.disabled = true;
    note.textContent = "";
    try {
      if (on && await Notification.requestPermission() !== "granted") {
        box.checked = false;
        note.textContent = "Notifications are blocked. Allow them in your browser's site settings.";
      } else {
        await change(on);
        note.textContent = on ? "Alerts are on." : "Alerts are off.";
      }
    } catch (e) {
      console.warn(e);
      box.checked = !on;
      note.textContent = "Could not change alerts. Please try again.";
    }
    box.disabled = false;
  };
}