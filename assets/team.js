// CORTEX-RAN team page, drawn from platform.json "team". Used by the lab portal and the public showcase.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const params = new URLSearchParams(location.search);
const platform = await fetch("platform.json", { cache: "no-cache" }).then((r) => r.json());
// on the public site, empty fields are simply left out; in the lab copy they show what is still missing
const PUBLIC = platform.public || params.has("public") || location.hostname.endsWith(".github.io");
const team = platform.team || { members: [] };

$("footLab").textContent = `${platform.name} · ${platform.lab}`;
if (platform.lab_url) document.querySelectorAll(".lab-link").forEach((a) => { a.href = platform.lab_url; });
$("teamIntro").textContent = team.intro || "";

const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");
const todo = (what) => (PUBLIC ? "" : `<span class="p-todo">${what} — add in platform.json "team"</span>`);
function person(m, cls) {
  const photo = m.photo ? `<img class="ph" src="${esc(m.photo)}" alt="${esc(m.name)}">` : `<div class="ph" aria-hidden="true">${esc(initials(m.name))}</div>`;
  const links = Object.entries(m.links || {}).map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(k)} ↗</a>`).join("");
  return `<article class="${cls} cx-card">${photo}
    <div>
      <h3 class="p-name">${esc(m.name)}</h3>
      ${m.role ? `<div class="p-role">${esc(m.role)}</div>` : todo("role")}
      <div class="p-aff">${esc(m.affiliation || platform.lab)}</div>
      ${m.bio ? `<p class="p-bio">${esc(m.bio)}</p>` : todo("bio")}
      ${(m.interests || []).length ? `<div class="p-int">${m.interests.map((i) => `<span>${esc(i)}</span>`).join("")}</div>` : ""}
      ${links ? `<div class="p-links">${links}</div>` : ""}
    </div></article>`;
}
const [pi, ...rest] = team.members || [];
$("pi").innerHTML = pi ? person(pi, "pi") : "";
$("people").innerHTML = rest.map((m) => person(m, "person")).join("");
