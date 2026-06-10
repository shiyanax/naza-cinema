import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Clock, Globe, Lock, Play, Star, X } from 'lucide-react'

const API_BASE_URL = 'https://api.themoviedb.org/3'
const API_KEY = import.meta.env.VITE_TMDB_API_KEY

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`
  }
}

const MoviePage = ({ fetchMovieTrailer }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [movie, setMovie] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [trailerError, setTrailerError] = useState('')
  const [trailerUrl, setTrailerUrl] = useState(null)
  const [isFullMovieLocked, setIsFullMovieLocked] = useState(false)

  useEffect(() => {
    const fetchMovie = async () => {
      setIsLoading(true)
      setError('')

      try {
        const response = await fetch(`${API_BASE_URL}/movie/${id}`, API_OPTIONS)
        if (!response.ok) {
          throw new Error('Failed to fetch movie details')
        }

        const data = await response.json()
        setMovie(data)
      } catch (err) {
        console.error(err)
        setError('Unable to load movie details. Please try again later.')
      } finally {
        setIsLoading(false)
      }
    }

    if (id) {
      fetchMovie()
    }
  }, [id])

  if (isLoading) {
    return (
      <main className="movie-page">
        <div className="pattern" />

        <div className="wrapper">
          <p className="movie-page-status">Loading movie details...</p>
        </div>
      </main>
    )
  }

  if (error) {
    return (
      <main className="movie-page">
        <div className="pattern" />

        <div className="wrapper">
          <p className="movie-page-error">{error}</p>
          <Link to="/" className="movie-back-link mt-4 inline-block">
            Back to search
          </Link>
        </div>
      </main>
    )
  }

  if (!movie) {
    return null
  }

  const handleWatchTrailer = async () => {
    const trailerKey = await fetchMovieTrailer(id)

    if (trailerKey) {
      setTrailerUrl(`https://www.youtube.com/embed/${trailerKey}`)
      setTrailerError("")
    } else {
      setTrailerError("No trailer found for this movie.")
    }
  }

  const handleWatchFullMovie = () => {
    if (!localStorage.getItem('demoUser')) {
      navigate(`/login?redirect=/movie/${id}`)
      return
    }

    setIsFullMovieLocked(true)
  }

  return (
    <main className="movie-page">
      <div className="pattern" />

      <div className="wrapper">
        <Link to="/" className="movie-back-link">
          <ArrowLeft size={16} strokeWidth={2} />
          Back to home
        </Link>

        <section className="movie-detail-card">
          <div className="movie-detail-poster">
            <img
              src={
                movie.poster_path
                  ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                  : '/no-movie.png'
              }
              alt={movie.title}
              className="movie-poster"
            />
          </div>

          <div>
            <h1 className="movie-title">{movie.title}</h1>
            <p className="movie-tagline">{movie.tagline}</p>

            <div className="movie-meta">
              <span className="meta-item">
                <Star className="meta-icon rating-icon" size={16} fill="currentColor" />
                {movie.vote_average?.toFixed(1) || 'N/A'}
              </span>
              <span className="meta-item">
                <Calendar className="meta-icon" size={16} />
                Release: {movie.release_date || 'Unknown'}
              </span>
              <span className="meta-item">
                <Clock className="meta-icon" size={16} />
                Runtime: {movie.runtime ? `${movie.runtime} min` : 'N/A'}
              </span>
              <span className="meta-item">
                <Globe className="meta-icon" size={16} />
                Language: {movie.original_language?.toUpperCase() || 'N/A'}
              </span>
            </div>

            <div className="movie-action-row">
              <button type="button" className="movie-back-link" onClick={handleWatchTrailer}>
                <Play size={16} strokeWidth={2} />
                Watch Trailer
              </button>

              <button type="button" className="primary-action compact-action" onClick={handleWatchFullMovie}>
                <Lock size={16} strokeWidth={2} />
                Watch Full Movie
              </button>
            </div>

            {trailerError && (
              <p className="movie-page-error mt-3">{trailerError}</p>
            )}

            <section className="movie-section">
              <h2 className="movie-section-title">Overview</h2>
              <p className="movie-overview">{movie.overview || 'No overview available.'}</p>
            </section>

            {movie.genres?.length > 0 && (
              <section className="movie-section">
                <h2 className="movie-section-title">Genres</h2>
                <div className="movie-genre-list">
                  {movie.genres.map((genre) => (
                    <span key={genre.id} className="movie-genre">
                      {genre.name}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>
        </section>

        {trailerUrl && (
          <div className="trailer-overlay" onClick={() => setTrailerUrl(null)}>
            <button
              type="button"
              className="trailer-close"
              onClick={() => setTrailerUrl(null)}
              aria-label="Close trailer"
            >
              <X size={22} strokeWidth={2.2} />
            </button>

            <div className="trailer-player" onClick={(event) => event.stopPropagation()}>
              <iframe
                src={trailerUrl}
                title="Movie Trailer"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="trailer-iframe"
              />
            </div>
          </div>
        )}

        {isFullMovieLocked && (
          <div className="access-modal-overlay" onClick={() => setIsFullMovieLocked(false)}>
            <div className="access-modal" onClick={(event) => event.stopPropagation()}>
              <button
                type="button"
                className="access-modal-close"
                onClick={() => setIsFullMovieLocked(false)}
                aria-label="Close full movie locked modal"
              >
                <X size={20} strokeWidth={2.2} />
              </button>

              <h2>Full Movie Locked</h2>
              <p>Full movie access is locked in this demo. Please contact Naza for access.</p>

              <div className="access-modal-actions">
                <button type="button" className="auth-btn auth-signup">
                  Contact Naza
                </button>
                <button type="button" className="auth-btn auth-login" onClick={() => setIsFullMovieLocked(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

export default MoviePage
