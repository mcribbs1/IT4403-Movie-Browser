
/*
IT 4403 Group Project - Movie Browser
File: js/script.js
Developer: Tom
API Integration and jQuery Updates: Madelyn

Handles the user interface, movie displays, navigation,
search, genre filtering, and watchlist functionality.
*/

// Import backend API functions and image configuration.
import {
    getTrendingMovies,
    getPopularMovies,
    searchMovies,
    getMovieDetails,
    getGenres,
    getMoviesByGenre
} from "./api.js";

import { TMDB_IMAGE_URL } from "./config.js";

const $ = id => document.getElementById(id);

// Use smaller poster images for movie cards.
const CARD_IMG = TMDB_IMAGE_URL.replace("/w500", "/w342");

// Track the previous movie list for navigation.
let lastList = { loader: () => loadTrending() };

// Escape special HTML characters before displaying text.
function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, c =>
        ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[c])
    );
}


// WATCHLIST

// Store the watchlist locally so it remains after refreshing.
const getWatchlist = () =>
    JSON.parse(localStorage.getItem("watchlist") || "[]");

const inWatchlist = id =>
    getWatchlist().some(m => m.id === id);

function saveWatchlist(list) {
    localStorage.setItem("watchlist", JSON.stringify(list));
    $("wl-count").textContent = list.length;
}

// Add or remove a movie from the watchlist.
function toggleWatchlist(m) {
    const list = getWatchlist();

    saveWatchlist(inWatchlist(m.id)
        ? list.filter(x => x.id !== m.id)
        : [...list, {
            id: m.id,
            title: m.title,
            poster_path: m.poster_path,
            vote_average: m.vote_average,
            release_date: m.release_date
        }]
    );
}


// NAVIGATION

// Update the active navigation button for accessibility.
function setNav(activeId) {
    ["nav-trending", "nav-popular", "nav-watchlist"].forEach(id => {
        if (id === activeId) {
            $(id).setAttribute("aria-current", "page");
        } else {
            $(id).removeAttribute("aria-current");
        }
    });
}


// MOVIE GRID

// Dynamically update the SPA using jQuery.
function showGrid(title, movies, emptyMsg = "No movies found.") {
    jQuery("#movie-details").prop("hidden", true);
    jQuery("#movie-grid").prop("hidden", false);
    jQuery("#view-title").text(title);
    jQuery("#movie-grid").empty();

    jQuery("#status").text(
        movies.length ? `${movies.length} movies shown.` : emptyMsg
    );

    // Create a movie card for each returned movie.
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
                    ${saved ? "Remove" : "+ Watchlist"}
                </button>
            </div>`;

        // Connect the movie card buttons to their functions.
        card.querySelector(".details-btn").onclick = () => loadDetails(m.id);

        card.querySelector(".wl-btn").onclick = () => {
            toggleWatchlist(m);
            lastList.loader();
        };

        // Display each movie card using jQuery.
        jQuery("#movie-grid").append(card);
    });
}


// MOVIE DETAILS

// Display detailed movie information without reloading the page.
function showDetails(m) {
    jQuery("#movie-grid").prop("hidden", true);

    const d = $("movie-details");

    jQuery("#movie-details").prop("hidden", false);
    jQuery("#view-title").text(m.title);
    jQuery("#status").text("");

    // Display up to eight cast members.
    const cast = (m.credits?.cast || []).slice(0, 8)
        .map(c => `<li>${esc(c.name)} as ${esc(c.character || "—")}</li>`)
        .join("");

    const saved = inWatchlist(m.id);

    d.innerHTML = `
        ${m.poster_path
            ? `<img src="${TMDB_IMAGE_URL}${m.poster_path}" alt="Poster for ${esc(m.title)}">`
            : ""}
        <div>
            <button type="button" id="back-btn">← Back to list</button>
            <p class="muted">
                ${esc(m.release_date || "Unknown date")} ·
                ${esc(m.runtime || "?")} min ·
                ★ ${(m.vote_average || 0).toFixed(1)}
            </p>
            <p>${(m.genres || []).map(g => esc(g.name)).join(", ")}</p>
            <p>${esc(m.overview || "No synopsis available.")}</p>
            <h3>Cast</h3>
            <ul>${cast || "<li>Not available</li>"}</ul>
            <button type="button" id="wl-detail" aria-pressed="${saved}">
                ${saved ? "Remove from watchlist" : "Add to watchlist"}
            </button>
        </div>`;

    // Return to the previous movie list.
    $("back-btn").onclick = () => lastList.loader();

    // Update the watchlist button when a movie is added or removed.
    $("wl-detail").onclick = () => {
        toggleWatchlist(m);

        const s = inWatchlist(m.id);

        $("wl-detail").textContent =
            s ? "Remove from watchlist" : "Add to watchlist";

        $("wl-detail").setAttribute("aria-pressed", s);
    };

    // Move keyboard focus to the main content.
    $("main").focus();
}


// API DATA LOADERS

// Handle API requests, loading messages, and errors.
async function run(title, fetcher, loader, navId, emptyMsg) {
    lastList = { loader };

    if (navId !== undefined) {
        setNav(navId);
    }

    $("status").textContent = "Loading…";

    try {
        const data = await fetcher();
        showGrid(title, data.results || [], emptyMsg);

    } catch (e) {
        $("movie-grid").innerHTML = "";
        $("status").textContent = "Error: " + e.message;
    }
}

// Load trending movies.
const loadTrending = () =>
    run("Trending Movies", getTrendingMovies, loadTrending, "nav-trending");

// Load popular movies.
const loadPopular = () =>
    run("Popular Movies", getPopularMovies, loadPopular, "nav-popular");

// Load movie search results.
const loadSearch = q =>
    run(
        `Results for "${q}"`,
        () => searchMovies(q),
        () => loadSearch(q),
        null,
        `No movies found for "${q}".`
    );

// Load movies matching the selected genre.
const loadGenre = (id, name) =>
    run(
        `${name} Movies`,
        () => getMoviesByGenre(id),
        () => loadGenre(id, name),
        null
    );

// Display movies saved in localStorage.
function loadWatchlist() {
    lastList = { loader: loadWatchlist };

    setNav("nav-watchlist");
    showGrid("My Watchlist", getWatchlist(), "Your watchlist is empty.");
}

// Request detailed information for a selected movie.
async function loadDetails(id) {
    $("status").textContent = "Loading details…";

    try {
        showDetails(await getMovieDetails(id));

    } catch (e) {
        $("status").textContent = "Error: " + e.message;
    }
}

// Populate the genre dropdown using API data.
async function loadGenres() {
    try {
        const data = await getGenres();

        $("genre-select").innerHTML =
            '<option value="">All genres</option>' +
            data.genres.map(g =>
                `<option value="${g.id}">${esc(g.name)}</option>`
            ).join("");

    } catch (e) {
        $("status").textContent = "Could not load genres.";
    }
}


// EVENT HANDLERS

// Navigation buttons.
$("nav-trending").onclick = () => {
    $("genre-select").value = "";
    loadTrending();
};

$("nav-popular").onclick = () => {
    $("genre-select").value = "";
    loadPopular();
};

$("nav-watchlist").onclick = loadWatchlist;

// Handle movie searches without reloading the page.
$("search-form").onsubmit = e => {
    e.preventDefault();

    const q = $("search-input").value.trim();

    if (!q) {
        $("status").textContent = "Please enter a movie title.";
        return;
    }

    setNav(null);
    $("genre-select").value = "";
    loadSearch(q);
};

// Update the movie grid when a genre is selected.
$("genre-select").onchange = e => {
    const id = e.target.value;

    if (!id) {
        return loadTrending();
    }

    setNav(null);
    loadGenre(id, e.target.options[e.target.selectedIndex].text);
};


// APPLICATION STARTUP

// Restore the watchlist and load the initial movie content.
saveWatchlist(getWatchlist());
loadGenres();
loadTrending();
