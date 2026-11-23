
/*
========================================================
IT 4403 GROUP PROJECT - MOVIE BROWSER
========================================================

File: js/api.js
Developer: Madelyn

Purpose:
Connect the frontend to our backend movie API.

Madelyn's Responsibilities:
- Create functions that request movie information.
- Connect frontend requests to backend endpoints.
- Handle errors when requests fail.

Tom's Responsibilities:
- Call these functions from the frontend.
- Display the returned movie information.
- Build and style the movie interface.

IMPORTANT:
The TMDB access token is stored on the backend.
Do not add the access token to this file.

========================================================
*/


/*
MADELYN - API REQUEST HELPER

This function sends requests to our backend and
returns the JSON response.

It also checks for errors before returning the data.
*/

async function requestMovies(endpoint) {
    const response = await fetch(endpoint);

    // Check whether the request was successful.
    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }

    // Convert the response into JavaScript data.
    return await response.json();
}


/*
MADELYN - TRENDING MOVIES

Retrieve movies trending this week.
*/
export async function getTrendingMovies() {
    return await requestMovies("/api/movies/trending");
}


/*
MADELYN - POPULAR MOVIES

Retrieve popular movies.
*/
export async function getPopularMovies() {
    return await requestMovies("/api/movies/popular");
}


/*
MADELYN - MOVIE SEARCH

Search for movies using a title entered by the user.
*/
export async function searchMovies(query) {
    const encodedQuery = encodeURIComponent(query.trim());

    return await requestMovies(
        `/api/movies/search?query=${encodedQuery}`
    );
}


/*
MADELYN - MOVIE DETAILS

Retrieve information and cast for a selected movie.
*/
export async function getMovieDetails(movieId) {
    return await requestMovies(`/api/movies/${movieId}`);
}


/*
MADELYN - MOVIE GENRES

Retrieve the available movie genres.
*/
export async function getGenres() {
    return await requestMovies("/api/genres");
}


/*
MADELYN - MOVIES BY GENRE

Retrieve movies matching a selected genre.
*/
export async function getMoviesByGenre(genreId) {
    return await requestMovies(`/api/movies/genre/${genreId}`);
}


/*
========================================================
TOM - FRONTEND INTEGRATION NOTES
========================================================

The functions above are ready for frontend use.

Import the functions you need into your frontend
JavaScript file.

Example:

import { getTrendingMovies } from "./api.js";

getTrendingMovies()
    .then(data => {
        console.log(data.results);
    })
    .catch(error => {
        console.error("Unable to load movies:", error);
    });

Available functions:

getTrendingMovies()
getPopularMovies()
searchMovies(query)
getMovieDetails(movieId)
getGenres()
getMoviesByGenre(genreId)

IMPORTANT:
These functions return promises containing JSON data.

Tom will use the returned information to display
movie cards, search results, details, and genres.

The backend and frontend must use the same website
origin for these relative API URLs to work.

========================================================
*/
