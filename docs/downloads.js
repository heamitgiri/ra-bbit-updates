/* Downloads. The newest version and its size are written here; a page that has read the version list updates them. */
window.Rabbit = (() => {
  const newest = { win: { v: "3.15.0", mb: 362 }, mac: { v: "3.15.0", mb: 297 } }, names = { win: "Windows", mac: "Mac" };
  const base = "https://github.com/heamitgiri/ra-bbit-updates/releases/download/";
  const pick = (href) => { const q = new URL(href, location.href).searchParams, os = q.get("os") === "mac" ? "mac" : "win", v = q.get("v"); return { os, v: /^\d+\.\d+\.\d+$/.test(v || "") ? v : newest[os].v }; };
  const file = ({ os, v }) => `${base}v${v}/${os === "mac" ? `Ra-bbit.Next-${v}-arm64.dmg` : `Ra-bbit.Next.Setup.${v}.exe`}`;
  /* an installer is no use on a phone: send the link to the computer instead */
  const phone = /Android|iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  let note, timer;
  function say(text) {
    if (!note) { note = document.createElement("p"); note.className = "got"; note.setAttribute("role", "status"); document.body.append(note); }
    note.textContent = ""; requestAnimationFrame(() => { note.textContent = text; note.classList.add("on"); });
    clearTimeout(timer); timer = setTimeout(() => note.classList.remove("on"), 9000);
  }
  async function send() {
    const url = new URL("./", location.href).href;
    if (navigator.share) { try { await navigator.share({ title: "Ra-bbit for your computer", url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); say("Link copied. Send it to your computer and open it there."); } catch { say("Open this page on your computer: " + url); }
  }
  function start(what, quiet) {
    if (phone) return quiet ? undefined : send();
    location.assign(file(what)); if (quiet) return;
    say(`Ra-bbit ${what.v} for ${names[what.os]} is downloading. Look in your browser’s downloads.`);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="download.html?"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); start(pick(a.href));
  });
  return { newest, names, pick, start, phone };
})();
document.querySelectorAll("[data-os],[data-file]").forEach((b) => { const s = b.querySelector("span"); if (s) s.textContent = Rabbit.newest[b.dataset.os || b.dataset.file].mb + " MB"; });
/* the menu on small screens */
(() => {
  const nav = document.querySelector("nav[aria-label=Main]"), b = nav.querySelector(".more");
  const set = (on) => { nav.classList.toggle("open", on); b.setAttribute("aria-expanded", on); b.textContent = on ? "Close" : "Menu"; };
  b.addEventListener("click", () => set(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("click", (e) => { if (!nav.contains(e.target)) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); b.focus(); } });
})();
