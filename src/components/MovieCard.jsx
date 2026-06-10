import { Link } from 'react-router-dom'
import { Calendar, Globe, Play, Star } from 'lucide-react'

const MovieCard = ({ movie, onWatchTrailer }) => {
  // Destructure the movie object so we can use these values directly
  const {
    id,
    title,
    vote_average,
    poster_path,
    release_date,
    original_language,
  } = movie;

  const handleWatchTrailer = (event) => {
    event.preventDefault()
    event.stopPropagation()
    onWatchTrailer?.(id)
  }

  return (
    <Link to={`/movie/${id}`} className="block">
      <div className="movie-card">
        {/* 
          If the movie has a poster, show the TMDB poster.
          If not, show a fallback image.
        */}
        <img
          src={
            poster_path
              ? `https://image.tmdb.org/t/p/w500${poster_path}`
              : "/no-movie.png"
          }
          alt={title}
        />

          <div className="mt-4">
            <h3>{title}</h3>

          <div className="content">
            <div className="rating">
              <Star className="meta-icon rating-icon" size={16} fill="currentColor" />

              {/* Show rating with 1 decimal place, or N/A if missing */}
              <p>{vote_average ? vote_average.toFixed(1) : "N/A"}</p>

              <Globe className="meta-icon" size={16} />

              {/* Show the original movie language */}
              <p className="lang">{original_language}</p>

              <Calendar className="meta-icon" size={16} />

              {/* 
                release_date usually looks like "2024-05-10".
                split("-")[0] gets only the year: "2024".
              */}
              <p className="year">
                {release_date ? release_date.split("-")[0] : "N/A"}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="card-trailer-button"
            onClick={handleWatchTrailer}
          >
            <Play size={15} strokeWidth={2} />
            Watch Trailer
          </button>
        </div>
      </div>
    </Link>
  )
}

export default MovieCard;
