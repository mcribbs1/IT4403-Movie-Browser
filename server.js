
/*
========================================================
IT 4403 GROUP PROJECT - MOVIE BROWSER
========================================================

File: server.js
Developer: Madelyn

Purpose:
This file creates the backend server for our Movie Browser.

The server will:
1. Load our private TMDB access token.
2. Accept requests from the frontend.
3. Request movie information from TMDB.
4. Return movie data as JSON.

Madelyn's Responsibilities:
- Set up and maintain the backend server.
- Handle TMDB authentication.
- Create API endpoints for movie information.
- Handle errors from TMDB.

Tom's Responsibilities:
- Build the HTML and CSS interface.
- Connect the interface to our JavaScript functions.
- Design how movie information appears on screen.

IMPORTANT:
The TMDB access token must stay on the server.
Never send it to the frontend or upload it to GitHub.

========================================================
*/

// Load environment variables from our private .env file.
require("dotenv").config();

// Import Express to create our backend server.
const express = require("express");

// Create the Express application.
const app = express();

// Set the port used by our server.
// Azure may provide its own port when deployed.
const PORT = process.env.PORT || 3000;

// Read our private TMDB access token.
const TMDB_ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN;

// Base URL for TMDB API requests.
const TMDB_BASE_URL = "https://api.themoviedb.org/3";

// Allow Express to process JSON request bodies.
app.use(express.json());

// MADELYN - FRONTEND FILE ACCESS
// Allow Express to serve our HTML, CSS, and JavaScript files.
// This lets the frontend and backend run on the same localhost address.
app.use(express.static(__dirname));

/*
========================================================
MADelyn - TMDB API REQUEST FUNCTION
========================================================

This function sends requests to TMDB.

It:
1. Receives a TMDB API endpoint.
2. Sends an authenticated request.
3. Converts the response into JSON.
4. Returns the movie information.

========================================================
*/

async function fetchFromTMDB(endpoint) {
    // Stop if the API token has not been configured.
    if (!TMDB_ACCESS_TOKEN) {
        throw new Error("TMDB access token is missing.");
    }

    // Send the request to TMDB.
    const response = await fetch(`${TMDB_BASE_URL}${endpoint}`, {
        headers: {
            Authorization: `Bearer ${TMDB_ACCESS_TOKEN}`,
            Accept: "application/json"
        }
    });

    // Check whether TMDB accepted the request.
    if (!response.ok) {
        throw new Error(`TMDB request failed: ${response.status}`);
    }

    // Convert the response into JavaScript data.
    return await response.json();
}

/*
========================================================
MADelyn - TRENDING MOVIES ENDPOINT
========================================================

URL: /api/movies/trending

Purpose:
Retrieve trending movies from TMDB.

Tom can use this endpoint to display trending movies
on the home page.

========================================================
*/

app.get("/api/movies/trending", async (req, res) => {
    try {
        // Request trending movies for the current week.
        const movies = await fetchFromTMDB("/trending/movie/week");

        // Return the results to the frontend as JSON.
        res.json(movies);

    } catch (error) {
        // Log the error for debugging.
        console.error("Error fetching trending movies:", error.message);

        // Send a general error message to the frontend.
        res.status(500).json({
            error: "Unable to load trending movies."
        });
    }
});


/*
========================================================
MADELYN - POPULAR MOVIES ENDPOINT
========================================================

Endpoint: GET /api/movies/popular

Purpose:
This endpoint retrieves popular movies from TMDB.

How it works:
1. The frontend requests popular movies.
2. Our backend sends a request to TMDB.
3. TMDB returns movie information as JSON.
4. Our backend sends that information to the frontend.

Madelyn's Responsibilities:
- Maintain this endpoint.
- Handle the TMDB request and errors.

Tom's Responsibilities:
- Create the popular movies section in the interface.
- Display movie posters, titles, and ratings.
- Style the movie cards and layout.

========================================================
*/

app.get("/api/movies/popular", async (req, res) => {
    try {
        // Request popular movies from TMDB.
        const movies = await fetchFromTMDB("/movie/popular");

        // Return the movie information as JSON.
        res.json(movies);

    } catch (error) {
        // Log the error so we can troubleshoot problems.
        console.error("Error fetching popular movies:", error.message);

        // Return a general error message to the frontend.
        res.status(500).json({
            error: "Unable to load popular movies."
        });
    }
});

/*
========================================================
TOM - FRONTEND INTEGRATION NOTES
========================================================

The backend provides the following endpoint:

GET /api/movies/trending

Example frontend request:

fetch("/api/movies/trending")
    .then(response => response.json())
    .then(data => {
        console.log(data.results);
    });

TODO FOR TOM:
- Create the trending movies section in index.html.
- Design movie cards using HTML and CSS.
- Display movie titles, posters, and ratings.
- Make the layout responsive.

========================================================
*/

/*
========================================================
MADELYN - MOVIE SEARCH ENDPOINT
========================================================

Endpoint: GET /api/movies/search?query=movieTitle

Purpose:
Allows users to search for movies by title.

How it works:
1. The frontend sends a movie title to this endpoint.
2. The backend checks that the title is not empty.
3. The backend sends the search request to TMDB.
4. TMDB returns matching movies as JSON.
5. The backend returns those results to the frontend.

Madelyn's Responsibilities:
- Handle movie search requests.
- Validate search input.
- Retrieve matching movies from TMDB.
- Handle API errors.

Tom's Responsibilities:
- Create and style the search bar.
- Add a search button or Enter key functionality.
- Display matching movies in the interface.
- Display a message when no movies are found.

========================================================
*/

app.get("/api/movies/search", async (req, res) => {
    try {
        // Get the movie title entered by the user.
        const query = req.query.query;

        // Make sure the search value is valid and not empty.
        if (typeof query !== "string" || !query.trim()) {
            return res.status(400).json({
                error: "Please enter a movie title."
            });
        }

        // Encode the movie title so spaces and special
        // characters can be safely included in the URL.
        const encodedQuery = encodeURIComponent(query.trim());

        // Send the movie search request to TMDB.
        const movies = await fetchFromTMDB(
            `/search/movie?query=${encodedQuery}`
        );

        // Return the matching movies as JSON.
        res.json(movies);

    } catch (error) {
        // Log the error for troubleshooting.
        console.error("Error searching movies:", error.message);

        // Return a general error message to the frontend.
        res.status(500).json({
            error: "Unable to search for movies."
        });
    }
});

/*
========================================================
TOM - MOVIE SEARCH INTEGRATION NOTES
========================================================

The backend provides:

GET /api/movies/search?query=movieTitle

Example:
GET /api/movies/search?query=Batman

The frontend can request movie results using:

fetch("/api/movies/search?query=Batman")
    .then(response => response.json())
    .then(data => {
        console.log(data.results);
    });

TODO FOR TOM:
- Create a search input field in index.html.
- Create a search button.
- Connect the search input to this endpoint.
- Display the returned movie results.
- Style the search results.

========================================================
*/


/*
========================================================
MADELYN - MOVIE DETAILS ENDPOINT
========================================================

Endpoint: GET /api/movies/:id

Purpose:
Retrieve detailed information about one movie.

How it works:
1. The frontend provides a movie ID.
2. The backend checks that the ID is valid.
3. The backend requests movie details from TMDB.
4. TMDB returns the movie information as JSON.
5. The backend sends the information to the frontend.

Madelyn's Responsibilities:
- Validate movie IDs.
- Retrieve movie details and cast information.
- Handle errors from TMDB.

Tom's Responsibilities:
- Create the movie details section or modal.
- Display the movie information.
- Style the details view.
- Add a way to close or return from the details view.

========================================================
*/

app.get("/api/movies/:id", async (req, res) => {
    try {
        // Get the movie ID from the URL.
        const movieId = req.params.id;

        // Make sure the ID contains only numbers.
        if (!/^[0-9]+$/.test(movieId)) {
            return res.status(400).json({
                error: "Please provide a valid movie ID."
            });
        }

        // Request the movie details and cast information.
        // append_to_response allows us to retrieve credits
        // in the same request instead of making two requests.
        const movie = await fetchFromTMDB(
            `/movie/${movieId}?append_to_response=credits`
        );

        // Return the movie information as JSON.
        res.json(movie);

    } catch (error) {
        // Log the error for troubleshooting.
        console.error("Error fetching movie details:", error.message);

        // Return a general error message to the frontend.
        res.status(500).json({
            error: "Unable to load movie details."
        });
    }
});

/*
========================================================
TOM - MOVIE DETAILS INTEGRATION NOTES
========================================================

The backend provides:

GET /api/movies/:id

Example:
GET /api/movies/414906

The frontend can request movie details using:

fetch("/api/movies/414906")
    .then(response => response.json())
    .then(movie => {
        console.log(movie.title);
        console.log(movie.overview);
        console.log(movie.release_date);
        console.log(movie.credits.cast);

// Movie poster URL:
console.log(
    "https://image.tmdb.org/t/p/w500" + movie.poster_path
);

// Movie rating:
console.log(movie.vote_average);

// Movie genres:
console.log(movie.genres);

});

IMPORTANT:

Each movie returned from trending, popular, search,
or genre filtering includes a unique movie ID.

When a user selects a movie, use that movie's ID
to request its detailed information.

Example:
If a movie has ID 414906, request:
/api/movies/414906

TODO FOR TOM:
- Create a movie details panel or modal.
- Display the movie poster and description.
- Display release date, genres, and ratings.
- Display cast information.
- Add navigation back to the movie list.

========================================================
*/


/*
========================================================
MADELYN - MOVIE GENRE LIST ENDPOINT
========================================================

Endpoint: GET /api/genres

Purpose:
Retrieve the list of movie genres available from TMDB.

How it works:
1. The frontend requests the genre list.
2. The backend requests the genres from TMDB.
3. TMDB returns genre IDs and names.
4. The backend returns that information as JSON.

Madelyn's Responsibilities:
- Retrieve genre information from TMDB.
- Handle errors from the API.

Tom's Responsibilities:
- Create a genre dropdown or selection menu.
- Display the available genre names.
- Allow users to select a genre.

========================================================
*/

app.get("/api/genres", async (req, res) => {
    try {
        // Request the available movie genres from TMDB.
        const genres = await fetchFromTMDB("/genre/movie/list");

        // Return the genre list as JSON.
        res.json(genres);

    } catch (error) {
        // Log the error for troubleshooting.
        console.error("Error fetching genres:", error.message);

        // Return an error message to the frontend.
        res.status(500).json({
            error: "Unable to load movie genres."
        });
    }
});

/*
========================================================
MADELYN - MOVIES BY GENRE ENDPOINT
========================================================

Endpoint: GET /api/movies/genre/:id

Purpose:
Retrieve movies that belong to a selected genre.

How it works:
1. The frontend provides a genre ID.
2. The backend checks that the ID is valid.
3. The backend requests movies in that genre from TMDB.
4. TMDB returns matching movies.
5. The backend returns those movies as JSON.

Madelyn's Responsibilities:
- Validate the genre ID.
- Retrieve movies using TMDB's discover endpoint.
- Handle API errors.

Tom's Responsibilities:
- Connect the genre selection to this endpoint.
- Display the movies returned for that genre.
- Allow users to change their selected genre.

========================================================
*/

app.get("/api/movies/genre/:id", async (req, res) => {
    try {
        // Get the genre ID from the URL.
        const genreId = req.params.id;

        // Make sure the genre ID contains only numbers.
        if (!/^[0-9]+$/.test(genreId)) {
            return res.status(400).json({
                error: "Please provide a valid genre ID."
            });
        }

        // Request movies that match the selected genre.
        const movies = await fetchFromTMDB(
            `/discover/movie?with_genres=${genreId}`
        );

        // Return the matching movies as JSON.
        res.json(movies);

    } catch (error) {
        // Log the error for troubleshooting.
        console.error("Error filtering movies by genre:", error.message);

        // Return an error message to the frontend.
        res.status(500).json({
            error: "Unable to filter movies by genre."
        });
    }
});

/*
========================================================
TOM - GENRE FILTER INTEGRATION NOTES
========================================================

The backend provides two endpoints:

GET /api/genres
GET /api/movies/genre/:id

Example genre IDs:
28 = Action
35 = Comedy
27 = Horror

Example frontend requests:

// Retrieve the available genres.
fetch("/api/genres")
    .then(response => response.json())
    .then(data => {
        console.log(data.genres);
    });

// Retrieve movies in the Action genre.
fetch("/api/movies/genre/28")
    .then(response => response.json())
    .then(data => {
        console.log(data.results);
    });

TODO FOR TOM:
- Create a dropdown or menu for movie genres.
- Display genre names from the API.
- Use the selected genre ID to request matching movies.
- Display the filtered movie results.
- Style the genre filter to match the rest of the website.

========================================================
*/

/*
========================================================
MADelyn - SERVER STARTUP
========================================================
*/

// Start the backend server.
app.listen(PORT, () => {
    console.log(`Movie Browser server running on port ${PORT}`);
});

