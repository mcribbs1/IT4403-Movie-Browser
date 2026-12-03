/* js/script.js - Tom: interface logic (ES module).
   Uses Madelyn's functions from api.js and the image URL from config.js. */
import {
  getTrendingMovies, getPopularMovies, searchMovies,
  getMovieDetails, getGenres, getMoviesByGenre
} from "./api.js";
import { TMDB_IMAGE_URL } from "./config.js";

const $ = id => document.getElementById(id);
// Smaller poster for cards, config's w500 for the detail view.
const CARD_IMG = TMDB_IMAGE_URL.replace("/w500", "/w342");

let lastList = { loader: () => loadTrending() };

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- Watchlist (localStorage) ---------- */
const getWatchlist = () => JSON.parse(localStorage.getItem("watchlist") || "[]");
const inWatchlist = id => getWatchlist().some(m => m.id === id);
function saveWatchlist(list) {
  localStorage.setItem("watchlist", JSON.stringify(list));
  $("wl-count").textContent = list.length;
}
function toggleWatchlist(m) {
  const list = getWatchlist();
  saveWatchlist(inWatchlist(m.id)
    ? list.filter(x => x.id !== m.id)
    : [...list, { id: m.id, title: m.title, poster_path: m.poster_path,
                  vote_average: m.vote_average, release_date: m.release_date }]);
}

/* ---------- Display ---------- */
function setNav(activeId) {
  ["nav-trending", "nav-popular", "nav-watchlist"].forEach(id => {
    if (id === activeId) $(id).setAttribute("aria-current", "page");
    else $(id).removeAttribute("aria-current");
  });
}

function showGrid(title, movies, emptyMsg = "No movies found.") {
  $("movie-details").hidden = true;
  $("movie-grid").hidden = false;
  $("view-title").textContent = title;
  const grid = $("movie-grid");
  grid.innerHTML = "";
  $("status").textContent = movies.length ? `${movies.length} movies shown.` : emptyMsg;

  movies.forEach(m => {
    const saved = inWatchlist(m.id);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      ${m.poster_path
        ? `<img src="${CARD_IMG}${m.poster_path}" alt="Poster for ${esc(m.title)}" loading="lazy">`
        : `<div class="no-poster" role="img" aria-label="No poster available">No poster</div>`}
      <div class="info">
        <h3>${esc(m.title)}</h3>
        <span class="rating">★ ${(m.vote_average || 0).toFixed(1)}</span>
        <span class="muted">${esc((m.release_date || "").slice(0, 4))}</span>
        <button type="button" class="details-btn">View details</button>
        <button type="button" class="wl-btn" aria-pressed="${saved}"
          aria-label="${saved ? "Remove" : "Add"} ${esc(m.title)} ${saved ? "from" : "to"} watchlist">
          ${saved ? "Remove" : "+ Watchlist"}</button>
      </div>`;
    card.querySelector(".details-btn").onclick = () => loadDetails(m.id);
    card.querySelector(".wl-btn").onclick = () => {
      toggleWatchlist(m);
      lastList.loader();
    };
    grid.appendChild(card);
  });
}

function showDetails(m) {
  $("movie-grid").hidden = true;
  const d = $("movie-details");
  d.hidden = false;
  $("view-title").textContent = m.title;
  $("status").textContent = "";
  const cast = (m.credits?.cast || []).slice(0, 8)
    .map(c => `<li>${esc(c.name)} as ${esc(c.character || "—")}</li>`).join("");
  const saved = inWatchlist(m.id);
  d.innerHTML = `
    ${m.poster_path ? `<img src="${TMDB_IMAGE_URL}${m.poster_path}" alt="Poster for ${esc(m.title)}">` : ""}
    <div>
      <button type="button" id="back-btn">← Back to list</button>
      <p class="muted">${esc(m.release_date || "Unknown date")} · ${esc(m.runtime || "?")} min · ★ ${(m.vote_average || 0).toFixed(1)}</p>
      <p>${(m.genres || []).map(g => esc(g.name)).join(", ")}</p>
      <p>${esc(m.overview || "No synopsis available.")}</p>
      <h3>Cast</h3>
      <ul>${cast || "<li>Not available</li>"}</ul>
      <button type="button" id="wl-detail" aria-pressed="${saved}">
        ${saved ? "Remove from watchlist" : "Add to watchlist"}</button>
    </div>`;
  $("back-btn").onclick = () => lastList.loader();
  $("wl-detail").onclick = () => {
    toggleWatchlist(m);
    const s = inWatchlist(m.id);
    $("wl-detail").textContent = s ? "Remove from watchlist" : "Add to watchlist";
    $("wl-detail").setAttribute("aria-pressed", s);
  };
  $("main").focus();
}

/* ---------- Loaders (use Madelyn's api.js functions) ---------- */
async function run(title, fetcher, loader, navId, emptyMsg) {
  lastList = { loader };
  if (navId !== undefined) setNav(navId);
  $("status").textContent = "Loading…";
  try {
    const data = await fetcher();
    showGrid(title, data.results || [], emptyMsg);
  } catch (e) {
    $("movie-grid").innerHTML = "";
    $("status").textContent = "Error: " + e.message;
  }
}
const loadTrending = () => run("Trending Movies", getTrendingMovies, loadTrending, "nav-trending");
const loadPopular = () => run("Popular Movies", getPopularMovies, loadPopular, "nav-popular");
const loadSearch = q => run(`Results for "${q}"`, () => searchMovies(q),
  () => loadSearch(q), null, `No movies found for "${q}".`);
const loadGenre = (id, name) => run(`${name} Movies`, () => getMoviesByGenre(id),
  () => loadGenre(id, name), null);

function loadWatchlist() {
  lastList = { loader: loadWatchlist };
  setNav("nav-watchlist");
  showGrid("My Watchlist", getWatchlist(), "Your watchlist is empty.");
}
async function loadDetails(id) {
  $("status").textContent = "Loading details…";
  try {
    showDetails(await getMovieDetails(id));
  } catch (e) {
    $("status").textContent = "Error: " + e.message;
  }
}
async function loadGenres() {
  try {
    const data = await getGenres();
    $("genre-select").innerHTML = '<option value="">All genres</option>' +
      data.genres.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join("");
  } catch (e) {
    $("status").textContent = "Could not load genres.";
  }
}

/* ---------- Events ---------- */
$("nav-trending").onclick = () => { $("genre-select").value = ""; loadTrending(); };
$("nav-popular").onclick = () => { $("genre-select").value = ""; loadPopular(); };
$("nav-watchlist").onclick = loadWatchlist;
$("search-form").onsubmit = e => {
  e.preventDefault();
  const q = $("search-input").value.trim();
  if (!q) { $("status").textContent = "Please enter a movie title."; return; }
  setNav(null);
  $("genre-select").value = "";
  loadSearch(q);
};
$("genre-select").onchange = e => {
  const id = e.target.value;
  if (!id) return loadTrending();
  setNav(null);
  loadGenre(id, e.target.options[e.target.selectedIndex].text);
};

/* ---------- Start ---------- */
saveWatchlist(getWatchlist());
loadGenres();
loadTrending();
