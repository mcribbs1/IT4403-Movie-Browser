
/*
IT 4403 Group Project - Movie Browser
File: js/api.js
Developer: Madelyn

Connects the frontend to the backend movie API
and handles API requests and errors.
*/


// API REQUEST HELPER

// Send a request to the backend and return JSON data.
async function requestMovies(endpoint) {
    const response = await fetch(endpoint);

    // Check whether the request was successful.
    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }

    return await response.json();
}


// TRENDING MOVIES

// Retrieve movies trending during the current week.
export async function getTrendingMovies() {
    return await requestMovies("/api/movies/trending");
}


// POPULAR MOVIES

// Retrieve a list of popular movies.
export async function getPopularMovies() {
    return await requestMovies("/api/movies/popular");
}


// MOVIE SEARCH

// Search for movies using the title entered by the user.
export async function searchMovies(query) {
    // Encode spaces and special characters for the URL.
    const encodedQuery = encodeURIComponent(query.trim());

    return await requestMovies(
        `/api/movies/search?query=${encodedQuery}`
    );
}


// MOVIE DETAILS

// Retrieve detailed movie information and cast.
export async function getMovieDetails(movieId) {
    return await requestMovies(`/api/movies/${movieId}`);
}


// MOVIE GENRES

// Retrieve available genre names and IDs.
export async function getGenres() {
    return await requestMovies("/api/genres");
}


// GENRE FILTERING

// Retrieve movies matching the selected genre.
export async function getMoviesByGenre(genreId) {
    return await requestMovies(`/api/movies/genre/${genreId}`);
}
