
# IT 4403 - Movie Browser

## Live Website

https://it4403-movie-browser.onrender.com/

The application is hosted on Render, which serves both
the frontend and Node.js backend.

The application uses Render's free hosting tier, so the
initial page load may take longer after periods of inactivity.

## Project Overview

Movie Browser is a responsive single-page application (SPA)
developed for IT 4403 - Advanced Web and Mobile Applications
at Kennesaw State University.

The application uses The Movie Database (TMDB) API to allow
users to discover movies, search by title, filter by genre,
view detailed movie information, and create a personal watchlist.

## Features

- Weekly trending movies
- Popular movies
- Movie search by title
- Genre filtering
- Detailed movie information and cast
- Personal watchlist using localStorage
- Responsive design for desktop and mobile devices
- Dynamic page updates without refreshing
- Loading indicators and error handling
- Accessibility features

## Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- jQuery
- AJAX (Fetch API)
- localStorage

### Backend
- Node.js
- Express.js
- dotenv
- TMDB API
- JSON

### Development Tools
- Visual Studio Code
- Git
- GitHub

## Project Structure

    IT4403-Movie-Browser/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── api.js
    │   ├── config.js
    │   └── script.js
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── README.md
    └── server.js

## How It Works

The frontend sends asynchronous requests to the Express
backend. The backend communicates with TMDB using a private
access token and returns movie information as JSON.

JavaScript and jQuery dynamically update the interface
without requiring a full page reload. The watchlist is stored
using localStorage so saved movies remain available after
refreshing or closing the browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/movies/trending | Retrieve weekly trending movies |
| GET | /api/movies/popular | Retrieve popular movies |
| GET | /api/movies/search?query=title | Search movies by title |
| GET | /api/movies/:id | Retrieve movie details and cast |
| GET | /api/genres | Retrieve available movie genres |
| GET | /api/movies/genre/:id | Retrieve movies by genre |

## Local Setup

1. Clone the GitHub repository:

       git clone https://github.com/mcribbs1/IT4403-Movie-Browser.git

2. Navigate to the project directory:

       cd IT4403-Movie-Browser

3. Install the required dependencies:

       npm install

4. Create a `.env` file in the project directory and add
   your TMDB API read access token:

       TMDB_ACCESS_TOKEN=your_access_token_here

5. Start the server:

       npm start

6. Open the application in your browser:

       http://localhost:3000

## Security

The TMDB access token is stored in a private `.env` file
and is never exposed to the frontend. The `.gitignore`
file prevents private credentials and installed Node.js
dependencies from being uploaded to GitHub.

## Team Contributions

### Madelyn Cribbs - Backend Development

- Express server development
- TMDB API authentication and integration
- API endpoint development
- Frontend API request functions
- Input validation and error handling
- Backend security configuration
- jQuery integration

### Tom - Frontend Development

- HTML structure and user interface
- CSS styling and responsive design
- Dynamic movie cards and details
- Search and genre filtering interface
- Watchlist functionality
- Navigation and accessibility features

## Data Source

Movie information and images are provided by
[The Movie Database (TMDB)](https://www.themoviedb.org/).

This product uses the TMDB API but is not endorsed
or certified by TMDB.

## GitHub Repository

https://github.com/mcribbs1/IT4403-Movie-Browser
