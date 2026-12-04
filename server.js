
/*
IT 4403 Group Project - Movie Browser
File: server.js
Developer: Madelyn

Handles TMDB authentication, API requests,
and communication with the frontend.
*/

// Server configuration
require("dotenv").config();
const express = require("express");
const app = express();

const PORT = process.env.PORT || 3000;

// Keep the TMDB access token private on the backend.
const TMDB_ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN;
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

app.use(express.json());


// FRONTEND FILE ACCESS

// Only serve files required by the frontend.
app.use("/js", express.static(__dirname + "/js"));
app.use("/css", express.static(__dirname + "/css"));

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/index.html");
});


// TMDB API REQUEST HELPER

// Send authenticated requests to TMDB and return JSON data.
async function fetchFromTMDB(endpoint) {
    if (!TMDB_ACCESS_TOKEN) {
        throw new Error("TMDB access token is missing.");
    }

    const response = await fetch(`${TMDB_BASE_URL}${endpoint}`, {
        headers: {
            Authorization: `Bearer ${TMDB_ACCESS_TOKEN}`,
            Accept: "application/json"
        }
    });

    // Check whether the API request was successful.
    if (!response.ok) {
        throw new Error(`TMDB request failed: ${response.status}`);
    }

    return await response.json();
}


// TRENDING MOVIES

// Retrieve movies trending during the current week.
app.get("/api/movies/trending", async (req, res) => {
    try {
        const movies = await fetchFromTMDB("/trending/movie/week");
        res.json(movies);

    } catch (error) {
        console.error("Error fetching trending movies:", error.message);

        res.status(500).json({
            error: "Unable to load trending movies."
        });
    }
});


// POPULAR MOVIES

// Retrieve a list of popular movies.
app.get("/api/movies/popular", async (req, res) => {
    try {
        const movies = await fetchFromTMDB("/movie/popular");
        res.json(movies);

    } catch (error) {
        console.error("Error fetching popular movies:", error.message);

        res.status(500).json({
            error: "Unable to load popular movies."
        });
    }
});


// MOVIE SEARCH

// Search for movies using the title entered by the user.
app.get("/api/movies/search", async (req, res) => {
    try {
        const query = req.query.query;

        // Validate the search input.
        if (typeof query !== "string" || !query.trim()) {
            return res.status(400).json({
                error: "Please enter a movie title."
            });
        }

        // Encode spaces and special characters for the URL.
        const encodedQuery = encodeURIComponent(query.trim());

        const movies = await fetchFromTMDB(
            `/search/movie?query=${encodedQuery}`
        );

        res.json(movies);

    } catch (error) {
        console.error("Error searching movies:", error.message);

        res.status(500).json({
            error: "Unable to search for movies."
        });
    }
});


// MOVIE DETAILS

// Retrieve detailed information for a selected movie.
app.get("/api/movies/:id", async (req, res) => {
    try {
        const movieId = req.params.id;

        // Make sure the movie ID contains only numbers.
        if (!/^[0-9]+$/.test(movieId)) {
            return res.status(400).json({
                error: "Please provide a valid movie ID."
            });
        }

        // Retrieve movie details and cast in one API request.
        const movie = await fetchFromTMDB(
            `/movie/${movieId}?append_to_response=credits`
        );

        res.json(movie);

    } catch (error) {
        console.error("Error fetching movie details:", error.message);

        res.status(500).json({
            error: "Unable to load movie details."
        });
    }
});


// MOVIE GENRES

// Retrieve available genre names and IDs.
app.get("/api/genres", async (req, res) => {
    try {
        const genres = await fetchFromTMDB("/genre/movie/list");
        res.json(genres);

    } catch (error) {
        console.error("Error fetching genres:", error.message);

        res.status(500).json({
            error: "Unable to load movie genres."
        });
    }
});


// GENRE FILTERING

// Retrieve movies matching the selected genre.
app.get("/api/movies/genre/:id", async (req, res) => {
    try {
        const genreId = req.params.id;

        // Make sure the genre ID contains only numbers.
        if (!/^[0-9]+$/.test(genreId)) {
            return res.status(400).json({
                error: "Please provide a valid genre ID."
            });
        }

        const movies = await fetchFromTMDB(
            `/discover/movie?with_genres=${genreId}`
        );

        res.json(movies);

    } catch (error) {
        console.error("Error filtering movies by genre:", error.message);

        res.status(500).json({
            error: "Unable to filter movies by genre."
        });
    }
});


// SERVER STARTUP

// Use the hosting platform's port or default to port 3000.
app.listen(PORT, () => {
    console.log(`Movie Browser server running on port ${PORT}`);
});
