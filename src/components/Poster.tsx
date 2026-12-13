import type { WrappedData } from '../types'

type PosterStats = Pick<WrappedData, 'year' | 'totalTitles' | 'totalRuntime' | 'averageRating'>

// The same print appears in the preview and the user's opening frame.
export function Poster({ data }: { data: PosterStats }) {
  const hours = Math.round(data.totalRuntime / 60)
  return (
    <div className="ticket">
      <div className="ticket-print">
        <div className="ticket-edition"><span>★</span> A year on screen <span>★</span></div>
        <div className="ticket-year">{data.year}</div>
      </div>
      <div className="ticket-stub">
        <div><strong>{data.totalTitles}</strong>{data.totalTitles === 1 ? 'Title' : 'Titles'}</div>
        <div><strong>{hours ? hours + 'h' : data.totalRuntime ? data.totalRuntime + 'm' : '—'}</strong>Runtime</div>
        <div><strong>{data.averageRating.toFixed(1)}</strong>Avg rating</div>
      </div>
    </div>
  )
}
