// CORTEX-RAN project showcase: a static page built from platform.json and projects.json.
import { renderTeam } from "./team.js?v=80f37d82";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ext = (href, label) => `<a class="pl" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>`;

// ---- colour theme: light by default, the visitor's choice is remembered ----
const root = document.documentElement;
function setTheme(theme, save) {
  root.setAttribute("data-theme", theme);
  document.querySelectorAll("[data-theme-set]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.themeSet === theme)));
  if (save) { try { localStorage.setItem("cortex-theme", theme); } catch { /* private mode: not remembered */ } }
}
setTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light", false);
document.querySelectorAll("[data-theme-set]").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.themeSet, true)));

// ---- content ----
const [platform, projects] = await Promise.all([
  fetch("platform.json", { cache: "no-cache" }).then((r) => r.json()),
  fetch("projects.json", { cache: "no-cache" }).then((r) => r.json()),
]);
const papers = platform.papers || [];
const filter = { platform: "" };

$("heroLab").textContent = platform.lab;
$("heroFull").textContent = platform.full_name;
$("heroTag").textContent = platform.tagline;
$("footFull").textContent = platform.full_name;
$("footLab").textContent = `${platform.name} · ${platform.lab}`;
// lab website (platform.json "lab_url"): top bar and footer links
if (platform.lab_url) document.querySelectorAll(".lab-link").forEach((a) => { a.href = platform.lab_url; });

const members = platform.team?.members || [];
$("heroStats").innerHTML = [
  [projects.length, "research projects"],
  [platform.platforms.length, "testbeds"],
  [papers.length, papers.length === 1 ? "publication" : "publications"],
  [members.length, "team members"],
].filter(([n]) => n > 0).map(([n, k]) => `<div><b>${esc(n)}</b><span>${esc(k)}</span></div>`).join("");

// latest paper (papers are listed newest first)
if (papers.length) {
  $("latestTitle").textContent = papers[0].title;
  $("latest").href = "#paper-1";
  $("latest").hidden = false;
}

const photo = platform.photo;
$("platformPhoto").hidden = !photo;
if (photo) {
  $("platformPhoto").innerHTML = `<img src="${esc(photo)}" alt="${esc(platform.photo_caption || "CORTEX-RAN testbed")}">`
    + (platform.photo_caption ? `<figcaption>${esc(platform.photo_caption)}</figcaption>` : "");
}
$("acronym").innerHTML = platform.acronym.map((w) => `
  <div class="acr">
    <div class="acr-letter" aria-hidden="true">${esc(w.letter)}</div>
    <div><b>${esc(w.word)}</b><p>${esc(w.meaning)}</p></div>
  </div>`).join("");
$("testbeds").innerHTML = platform.platforms.map((p) => `
  <div class="tb"><div class="tb-id">${esc(p.id)}</div>${p.name && p.name !== p.id ? `<div class="tb-name">${esc(p.name)}</div>` : ""}<p>${esc(p.desc)}</p></div>`).join("");

// ---- projects ----
const projectId = (p) => `project-${slug(p.short || p.name)}`;
const color = (c) => (/^#[0-9a-f]{3,8}$/i.test(c || "") ? c : "");

function renderFilters() {
  const chip = (value, label) => `<button type="button" class="chip" data-v="${esc(value)}" aria-pressed="${filter.platform === value}">${esc(label)}</button>`;
  $("fPlat").innerHTML = chip("", "All") + platform.platforms.map((p) => chip(p.id, p.id)).join("");
  document.querySelectorAll("#fPlat .chip").forEach((b) => b.addEventListener("click", () => {
    filter.platform = b.dataset.v;
    renderFilters();
    renderCards();
  }));
}

function renderCards() {
  // a project on several testbeds lists them space-separated ("OAI Aerial")
  const shown = projects.filter((p) => !filter.platform || String(p.platform).split(/\s+/).includes(filter.platform));
  $("noMatch").hidden = shown.length > 0;
  $("cards").innerHTML = shown.map((p) => `<article class="card" id="${projectId(p)}"${color(p.color) ? ` style="--pc:${color(p.color)}"` : ""}>
      <div class="card-top"><span class="card-proj">${esc(p.name)}</span><span class="tag">${esc(p.platform)}</span></div>
      <h3>${esc(p.title || p.name)}</h3>
      ${p.authors ? `<p class="card-authors">${esc(p.authors)}${p.org ? ` · ${esc(p.org)}` : ""}</p>` : ""}
      <p class="card-sum">${esc(p.summary)}</p>
      <div class="card-links">
        ${p.video ? `<a href="${esc(p.video)}" target="_blank" rel="noopener">Video ↗</a>` : `<span class="off">Video</span>`}
        ${p.paper ? `<a href="${esc(p.paper)}" target="_blank" rel="noopener">Paper ↗</a>` : `<span class="off">Paper</span>`}
      </div>
    </article>`).join("");
}

renderFilters();
renderCards();
renderTeam(platform);

// ---- publications ----
const arxivId = (u) => (String(u || "").match(/arxiv\.org\/(?:abs|pdf)\/([^?#\s]+?)(?:v\d+)?(?:\.pdf)?$/i) || [])[1];
const yearOf = (p) => p.year || (String(p.venue || "").match(/\b(19|20)\d{2}\b/) || [""])[0];

$("papers").innerHTML = papers.map((p, i) => {
  const n = i + 1;
  const id = arxivId(p.arxiv);
  const proj = p.project ? projects.find((x) => x.short === p.project || x.name === p.project) : null;
  const links = [
    p.arxiv ? ext(p.arxiv, "arXiv ↗") : "",
    id ? ext(`https://arxiv.org/pdf/${id}`, "PDF ↗") : "",
    p.url ? ext(p.url, "DOI ↗") : "",
    proj ? `<a class="pl" href="#${projectId(proj)}" data-project="${esc(projectId(proj))}">Project: ${esc(proj.short || proj.name)}</a>` : "",
    p.bibtex ? `<button type="button" class="pl" aria-expanded="false" aria-controls="bib-${n}">BibTeX</button>` : "",
  ].join("");
  return `<li class="paper" id="paper-${n}">
    <div><div class="paper-year">${esc(yearOf(p))}</div><span class="paper-kind">${p.url ? "Published" : "Preprint"}</span></div>
    <div>
      <h3><a href="${esc(p.url || p.arxiv || "#")}" target="_blank" rel="noopener">${esc(p.title)}</a></h3>
      <p class="paper-authors">${esc(p.authors)}</p>
      <p class="paper-venue">${esc(p.venue)}</p>
      <div class="paper-links">${links}</div>
      ${p.bibtex ? `<div class="bib" id="bib-${n}" hidden><pre><code>${esc(p.bibtex)}</code></pre><button type="button" class="pl copy" data-copy="bib-${n}">Copy</button></div>` : ""}
    </div>
  </li>`;
}).join("");

// BibTeX: show / hide and copy
document.querySelectorAll(".paper [aria-controls^='bib-']").forEach((b) => b.addEventListener("click", () => {
  const box = $(b.getAttribute("aria-controls"));
  box.hidden = !box.hidden;
  b.setAttribute("aria-expanded", String(!box.hidden));
}));
document.querySelectorAll(".bib .copy").forEach((b) => b.addEventListener("click", async () => {
  const text = $(b.dataset.copy).querySelector("code").textContent;
  try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; }
  catch { b.textContent = "Select and copy"; }
  setTimeout(() => { b.textContent = "Copy"; }, 1600);
}));

// jump targets: show the project card even under a testbed filter, and mark the target briefly
function flash(el) {
  if (!el) return;
  el.classList.add("flash");
  setTimeout(() => el.classList.remove("flash"), 1600);
}
document.querySelectorAll("[data-project]").forEach((a) => a.addEventListener("click", (e) => {
  if (filter.platform) { filter.platform = ""; renderFilters(); renderCards(); }
  const card = $(a.dataset.project);
  if (!card) return;
  e.preventDefault();
  card.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${card.id}`);
  flash(card);
}));
$("latest").addEventListener("click", () => flash($("paper-1")));
