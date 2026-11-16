// Team section of the CORTEX-RAN page, drawn from platform.json "team" (first member = PI).
// Shared by the lab portal (portal.js) and the public showcase (site.js); empty fields are left out.
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");

function person(m, cls, lab) {
  const photo = m.photo ? `<img class="ph" src="${esc(m.photo)}" alt="${esc(m.name)}">` : `<div class="ph" aria-hidden="true">${esc(initials(m.name))}</div>`;
  const links = Object.entries(m.links || {}).map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(k)} ↗</a>`).join("");
  return `<article class="${cls} cx-card">${photo}
    <div>
      <h3 class="p-name">${esc(m.name)}</h3>
      ${m.role ? `<div class="p-role">${esc(m.role)}</div>` : ""}
      <div class="p-aff">${esc(m.affiliation || lab)}</div>
      ${m.bio ? `<p class="p-bio">${esc(m.bio)}</p>` : ""}
      ${(m.interests || []).length ? `<div class="p-int">${m.interests.map((i) => `<span>${esc(i)}</span>`).join("")}</div>` : ""}
      ${links ? `<div class="p-links">${links}</div>` : ""}
    </div></article>`;
}

export function renderTeam(platform) {
  const $ = (id) => document.getElementById(id);
  const team = platform.team;
  $("team").hidden = !team;
  if (!team) return;
  const [pi, ...rest] = team.members || [];
  $("teamIntro").textContent = team.intro || "";
  $("pi").innerHTML = pi ? person(pi, "pi", platform.lab) : "";
  $("people").innerHTML = rest.map((m) => person(m, "person", platform.lab)).join("");
}
