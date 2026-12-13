import { Star } from 'lucide-react'
import type { IMDBRating, MovieMetadata } from '../../types'

type Posters = Record<string, MovieMetadata>
type Entry = { label: string; count: number }

export function Ranking({ movies, metadata, compare = false }: {
  movies: IMDBRating[]; metadata: Posters; compare?: boolean
}) {
  return (
    <ol className="film-ranking">
      {movies.map((movie, i) => {
        const image = metadata[movie.const]?.posterPath
        const diff = movie.YourRating - movie.IMDbRating
        return (
          <li key={movie.const}>
            {image ? <img src={image} crossOrigin="anonymous" alt=""/> : <em>{String(i+1).padStart(2, '0')}</em>}
            <div>
              <strong>{movie.Title || movie.const}</strong>
              <small>{compare
                ? 'IMDb ' + movie.IMDbRating.toFixed(1) + '   /   ' + (diff > 0 ? '+' : '−') + Math.abs(diff).toFixed(1)
                : [movie.Year, movie.Genres.split(',')[0]].filter(Boolean).join('  ·  ')}</small>
            </div>
            <b><Star fill="currentColor"/>{movie.YourRating}</b>
          </li>
        )
      })}
    </ol>
  )
}

export function List({ entries }: {entries: Entry[]}) {
  const max = Math.max(...entries.map(row => row.count), 1)
  return (
    <ol className="chart-list">
      {entries.slice(0, 5).map(({label, count}) => (
        <li key={label}>
          <strong>{label}</strong><b>{count}</b>
          <div><div style={{width: count / max * 100 + '%'}}/></div>
        </li>
      ))}
    </ol>
  )
}

export function Columns({ entries }: {entries: Entry[]}) {
  const max = Math.max(...entries.map(row => row.count), 1)
  return (
    <div className="histogram">
      {entries.map(({label, count}) => (
        <div key={label} className={max === count ? 'peak' : ''}>
          <div style={{height: count / max * 100 + '%'}}>{count > 0 && <b>{count}</b>}</div>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}
