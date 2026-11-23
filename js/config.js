
/*
========================================================
IT 4403 GROUP PROJECT - MOVIE BROWSER
========================================================

File: config.js
Developer: Madelyn

Purpose:
This file stores the basic configuration for connecting
to The Movie Database (TMDB) API.

Madelyn's Responsibilities:
- Set up the TMDB API configuration.
- Provide the API base URL.
- Configure the movie poster image URL.

Tom's Responsibilities:
- No changes are needed in this file.
- Tom will use the movie data returned by our API
  functions when building the user interface.

IMPORTANT:
Never put a private API key or access token in this
file if it will be uploaded to a public GitHub repository.

========================================================
*/

// Base URL used to request movie information from TMDB.
export const TMDB_BASE_URL = "https://api.themoviedb.org/3";

// Base URL used to display movie poster images.
// The w500 setting requests an image 500 pixels wide.
export const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p/w500";

/*
========================================================
TOM - FRONTEND INTEGRATION NOTES
========================================================

Movie poster images can be displayed by combining
TMDB_IMAGE_URL with a movie's poster_path value.

Example:
TMDB_IMAGE_URL + movie.poster_path

The API functions will provide the movie information.
Tom can decide how to display it in the HTML and CSS.

========================================================
*/
