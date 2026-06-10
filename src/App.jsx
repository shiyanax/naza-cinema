import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Link, Routes, Route } from 'react-router-dom'
import Search from './components/Search.jsx'
import Spinner from './components/Spinner.jsx'
import MovieCard from './components/MovieCard.jsx'
import Navbar from './components/Navbar.jsx'
import { Calendar, ChevronLeft, ChevronRight, Globe, Star } from 'lucide-react'
import { useDebounce } from 'react-use'
import { getTrendingMovies, updateSearchCount } from './appwrite.js'
import MoviePage from './pages/MoviePage.jsx'
import LoginPage from './pages/LoginPage.jsx'

const API_BASE_URL = 'https://api.themoviedb.org/3';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`
  }
}

const App = () => {
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('')

  const [movieList, setMovieList] = useState([])
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const [trendingMovies, setTrendingMovies] = useState([])
  const [heroMovies, setHeroMovies] = useState([])
  const [activeHeroIndex, setActiveHeroIndex] = useState(0)
  // Debounce the search term to prevent making too many API requests
  // by waiting for the user to stop typing for 500ms
  useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm])

  const fetchMovies = async (query = '', genreId = '') => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const endpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
        : genreId
          ? `${API_BASE_URL}/discover/movie?sort_by=primary_release_date.desc&with_genres=${genreId}`
          : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

      const response = await fetch(endpoint, API_OPTIONS);

      if(!response.ok) {
        throw new Error('Failed to fetch movies');
      }

      const data = await response.json();

      if(data.Response === 'False') {
        setErrorMessage(data.Error || 'Failed to fetch movies');
        setMovieList([]);
        return;
      }

      setMovieList(data.results || []);

      console.log("Before Appwrite:", {
        query,
        results: data.results,
      });

      if(query && data.results.length > 0) {
        await updateSearchCount(query, data.results[0]);
      }
    } catch (error) {
      console.error(`Error fetching movies: ${error}`);
      setErrorMessage('Error fetching movies. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }

  const loadTrendingMovies = async () => {
    try {
      const movies = await getTrendingMovies();

      setTrendingMovies(movies);
    } catch (error) {
      console.error(`Error fetching trending movies: ${error}`);
    }
  }

  const fetchMovieTrailer = async (movieId) => {
    try {
      const endpoint = `${API_BASE_URL}/movie/${movieId}/videos`;

      const response = await fetch(endpoint, API_OPTIONS);

      if (!response.ok) {
        throw new Error("Failed to fetch trailer");
      }

      const data = await response.json();

      const trailer =
        data.results.find(
          (video) => video.site === "YouTube" && video.type === "Trailer"
        ) ||
        data.results.find((video) => video.site === "YouTube");

      return trailer ? trailer.key : null;
    } catch (error) {
      console.log("Error fetching trailer:", error);
      return null;
    }
  };

  const fetchHeroMovies = async (genreId = '') => {
    try {
      const endpoint = genreId
        ? `${API_BASE_URL}/discover/movie?sort_by=primary_release_date.desc&with_genres=${genreId}`
        : `${API_BASE_URL}/movie/now_playing?page=1`

      const response = await fetch(endpoint, API_OPTIONS)

      if (!response.ok) {
        throw new Error('Failed to fetch hero movies');
      }

      const data = await response.json();

      const filtered = (data.results || [])
        .filter((movie) => movie.backdrop_path && movie.poster_path && movie.title && movie.overview)
        .slice(0, 8);

      setHeroMovies(filtered);
      setActiveHeroIndex(0);
    } catch (error) {
      console.log('Error fetching hero movies:', error);
    }
  }

  const goToPrevHero = (event) => {
    event.stopPropagation()

    setActiveHeroIndex((prevIndex) =>
      prevIndex === 0 ? heroMovies.length - 1 : prevIndex - 1
    )
  }

  const goToNextHero = (event) => {
    event.stopPropagation()

    setActiveHeroIndex((prevIndex) =>
      prevIndex === heroMovies.length - 1 ? 0 : prevIndex + 1
    )
  }

  useEffect(() => {
    const loadMovies = async () => {
      await fetchMovies(debouncedSearchTerm, selectedGenre);
    }

    loadMovies();
  }, [debouncedSearchTerm, selectedGenre]);

  useEffect(() => {
    const loadTrending = async () => {
      await loadTrendingMovies();
    }

    loadTrending();
  }, []);

  useEffect(() => {
    const loadHeroMovies = async () => {
      await fetchHeroMovies(selectedGenre);
    }

    loadHeroMovies();
  }, [selectedGenre]);

  useEffect(() => {
    if (heroMovies.length === 0) return

    const interval = setInterval(() => {
      setActiveHeroIndex((prevIndex) =>
        prevIndex === heroMovies.length - 1 ? 0 : prevIndex + 1
      )
    }, 5000)

    return () => clearInterval(interval)
  }, [heroMovies])

  const activeHeroMovie = heroMovies[activeHeroIndex]

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <main>
              <div className="pattern" />

              <Navbar
                selectedGenre={selectedGenre}
                setSelectedGenre={setSelectedGenre}
              />

              <div className="wrapper">
                <header>
                  {activeHeroMovie && (
                    <Link
                      to={`/movie/${activeHeroMovie.id}`}
                      className="hero-carousel-link block"
                      aria-label={`View details for ${activeHeroMovie.title}`}
                    >
                      <section className="hero-carousel cursor-pointer">
                        <div
                          className="hero-backdrop"
                          style={{
                            backgroundImage: `url(https://image.tmdb.org/t/p/original${activeHeroMovie.backdrop_path})`,
                          }}
                        />

                        <div className="hero-overlay" />

                        <div className="hero-content">
                          <div className="hero-card">
                            <img
                              src={`https://image.tmdb.org/t/p/w500${activeHeroMovie.poster_path}`}
                              alt={activeHeroMovie.title}
                              className="hero-poster"
                            />
                          </div>

                          <div className="hero-details">
                            <h2 className="hero-title">{activeHeroMovie.title}</h2>
                            <p className="hero-overview">{activeHeroMovie.overview}</p>

                            <div className="hero-meta">
                              <span className="meta-item">
                                <Star className="meta-icon rating-icon" size={16} fill="currentColor" />
                                {activeHeroMovie.vote_average?.toFixed(1) || 'N/A'}
                              </span>
                              <span className="meta-item">
                                <Calendar className="meta-icon" size={16} />
                                Release: {activeHeroMovie.release_date ? activeHeroMovie.release_date.split('-')[0] : 'Unknown'}
                              </span>
                              <span className="meta-item">
                                <Globe className="meta-icon" size={16} />
                                Language: {activeHeroMovie.original_language?.toUpperCase() || 'N/A'}
                              </span>
                            </div>

                          </div>

                          <button
                            type="button"
                            className="hero-arrow hero-arrow-left"
                            onClick={goToPrevHero}
                            aria-label="Previous hero movie"
                          >
                            <ChevronLeft size={22} strokeWidth={2.3} />
                          </button>
                          <button
                            type="button"
                            className="hero-arrow hero-arrow-right"
                            onClick={goToNextHero}
                            aria-label="Next hero movie"
                          >
                            <ChevronRight size={22} strokeWidth={2.3} />
                          </button>

                          <div className="hero-dots">
                            {heroMovies.map((movie, index) => (
                              <button
                                key={movie.id}
                                type="button"
                                className={`hero-dot ${index === activeHeroIndex ? 'active' : ''}`}
                                onClick={(event) => {
                                  event.stopPropagation()
                                  setActiveHeroIndex(index)
                                }}
                                aria-label={`Go to movie ${index + 1}`}
                              />
                            ))}
                          </div>
                        </div>
                      </section>
                    </Link>
                  )}

                  <h1>Find <span className="text-gradient">Movies</span> You'll Enjoy Without the Hassle</h1>

                  <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
                </header>

                {trendingMovies.length > 0 && (
                  <section className="trending">
                    <h2>Trending Movies</h2>

                    <ul>
                      {trendingMovies.map((movie, index) => (
                        <li key={movie.$id}>
                          <p>{index + 1}</p>
                          <img src={movie.poster_url} alt={movie.title} />
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                <section className="all-movies">
                  <h2>All Movies</h2>

                  {isLoading ? (
                    <Spinner />
                  ) : errorMessage ? (
                    <p className="text-red-500">{errorMessage}</p>
                  ) : (
                    <ul>
                      {movieList.map((movie) => (
                        <MovieCard key={movie.id} movie={movie} />
                      ))}
                    </ul>
                  )}
                </section>
              </div>

            </main>
          }
        />
        <Route
          path="/movie/:id"
          element={<MoviePage fetchMovieTrailer={fetchMovieTrailer} />}
        />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </Router>
  )
}

export default App
