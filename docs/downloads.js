/* Downloads. The newest version and its size are written here; a page that has read the version list updates them. */
window.Rabbit = (() => {
  const newest = { win: { v: "3.15.0", mb: 362 }, mac: { v: "3.15.0", mb: 297 } }, names = { win: "Windows", mac: "Mac" };
  const base = "https://github.com/heamitgiri/ra-bbit-updates/releases/download/";
  const pick = (href) => { const q = new URL(href, location.href).searchParams, os = q.get("os") === "mac" ? "mac" : "win", v = q.get("v"); return { os, v: /^\d+\.\d+\.\d+$/.test(v || "") ? v : newest[os].v }; };
  const file = ({ os, v }) => `${base}v${v}/${os === "mac" ? `Ra-bbit.Next-${v}-arm64.dmg` : `Ra-bbit.Next.Setup.${v}.exe`}`;
  let note, timer;
  function start(what, quiet) {
    location.assign(file(what)); if (quiet) return;
    if (!note) { note = document.createElement("p"); note.className = "got"; note.setAttribute("role", "status"); document.body.append(note); }
    note.textContent = ""; requestAnimationFrame(() => { note.textContent = `Ra-bbit ${what.v} for ${names[what.os]} is downloading. Look in your browser’s downloads.`; note.classList.add("on"); });
    clearTimeout(timer); timer = setTimeout(() => note.classList.remove("on"), 9000);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="download.html?"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); start(pick(a.href));
  });
  return { newest, names, pick, start };
})();
document.querySelectorAll("[data-os],[data-file]").forEach((b) => { const s = b.querySelector("span"); if (s) s.textContent = Rabbit.newest[b.dataset.os || b.dataset.file].mb + " MB"; });
