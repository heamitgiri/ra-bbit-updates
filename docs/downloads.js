/* Downloads: always the newest version. No page and no link can ask for an older one. */
window.Rabbit = (() => {
  /* Raise these at every release: they are used when the public list does not answer. */
  const newest = { win: { v: "3.17.1", mb: 362 }, mac: { v: "3.17.1", mb: 297 } }, names = { win: "Windows", mac: "Mac" };
  /* Write a WhatsApp number (digits only, with the country code) or an email here: the plans and the privacy page then show it. */
  const contact = { whatsapp: "", email: "" };
  if (contact.whatsapp) { contact.link = (t) => `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(t)}`; } else if (contact.email) { contact.link = (t) => `mailto:${contact.email}?subject=Ra-bbit&body=${encodeURIComponent(t)}`; }
  contact.text = [contact.email && `Email: <a href="mailto:${contact.email}">${contact.email}</a>`, contact.whatsapp && `WhatsApp: <a href="https://wa.me/${contact.whatsapp}">+${contact.whatsapp}</a>`].filter(Boolean).join("<br>");
  const base = "https://github.com/heamitgiri/ra-bbit-updates/releases/download/", order = (v) => v.split(".").reduce((n, x) => n * 1000 + +x, 0);
  const pick = (href) => ({ os: new URL(href, location.href).searchParams.get("os") === "mac" ? "mac" : "win" });
  const file = (os) => { const v = newest[os].v; return `${base}v${v}/${os === "mac" ? `Ra-bbit.Next-${v}-arm64.dmg` : `Ra-bbit.Next.Setup.${v}.exe`}`; };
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
  /* the public list, asked once; without an answer in 3 seconds the versions written above are used */
  let asked;
  const list = () => (asked ||= (async () => {
    try {
      const res = await fetch("https://api.github.com/repos/heamitgiri/ra-bbit-updates/releases?per_page=30", { signal: AbortSignal.timeout(3000) }); if (!res.ok) return [];
      const all = (await res.json()).filter((r) => !r.draft && !r.prerelease && /^v\d+\.\d+\.\d+$/.test(r.tag_name)).map((r) => ({ v: r.tag_name.slice(1), date: r.published_at, notes: r.body || "", files: r.assets })).sort((a, b) => order(b.v) - order(a.v));
      for (const [os, end] of [["win", ".exe"], ["mac", ".dmg"]]) {
        const r = all.find((x) => x.files.some((a) => a.name.endsWith(end))), a = r && r.files.find((x) => x.name.endsWith(end));
        if (a && order(r.v) >= order(newest[os].v)) newest[os] = { v: r.v, mb: Math.round(a.size / 1e6), sum: (a.digest || "").replace("sha256:", "") };
      }
      return all;
    } catch { return []; }
  })());
  async function start({ os }, quiet) {
    if (phone) return quiet ? undefined : send();
    if (!quiet) say(`Getting the newest Ra-bbit for ${names[os]}…`);
    await list(); location.assign(file(os)); if (quiet) return;
    say(`Ra-bbit ${newest[os].v} for ${names[os]} is downloading. Look in your browser’s downloads.`);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="download.html?"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); start(pick(a.href));
  });
  const mine = !phone && /Macintosh/.test(navigator.userAgent) ? "mac" : "win";
  return { newest, names, pick, start, phone, list, order, contact, mine };
})();
document.querySelectorAll("[data-os],[data-file]").forEach((b) => { const s = b.querySelector("span"); if (s) s.textContent = Rabbit.newest[b.dataset.os || b.dataset.file].mb + " MB"; });
/* the menu on small screens */
(() => {
  const nav = document.querySelector("nav[aria-label=Main]"), b = nav.querySelector(".more");
  const set = (on) => { nav.classList.toggle("open", on); b.setAttribute("aria-expanded", on); b.setAttribute("aria-label", on ? "Close the menu" : "Menu"); };
  b.addEventListener("click", () => set(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("click", (e) => { if (!nav.contains(e.target)) set(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); b.focus(); } });
})();
