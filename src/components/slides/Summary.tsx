import { Clapperboard, Star } from 'lucide-react'
import type { WrappedData } from '../../types'

export function Summary({ data }: { data: WrappedData }) {
  const genre = data.topGenres[0]?.genre
  return (
    <div className="summary">
      <div className="summary-title"><Clapperboard size={22}/>IMDb Wrapped</div>
      <h2>My {data.year} picks</h2>
      <p className="verdict">{data.ratingPersona}</p>
      <div className="summary-stats">
        <div><b>{data.totalTitles}</b>{data.totalTitles === 1 ? 'Title' : 'Titles'}</div>
        <div><b>{data.averageRating.toFixed(1)}</b>Avg rating</div>
        {genre && <div><b>{genre}</b>Top genre</div>}
      </div>
      <h3>Highest rated</h3>
      <ol>
        {data.topRatedMovies.map((movie, i) => (
          <li key={movie.const}>
            <span>{i + 1}</span>
            <strong>{movie.Title || movie.const}</strong>
            <Star size={15} fill="currentColor"/>{movie.YourRating}
          </li>
        ))}
      </ol>
    </div>
  )
}
