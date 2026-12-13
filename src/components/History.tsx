import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { IMDBRating } from '../types'
import { pairedHistory } from '../insights'

export function History({ratings, year}: {ratings: IMDBRating[]; year: number}) {
  const points = useMemo(() => pairedHistory(ratings), [ratings])
  const [pinned, setPinned] = useState(year)
  const selected = points.find(p => p.year === pinned) ?? points.at(-1)
  const scroller = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = scroller.current
    if (!node) return
    function center() {
      const button = node?.querySelector<HTMLButtonElement>('button[aria-pressed=true]')
      if (node && button) node.scrollLeft = button.offsetLeft - (node.clientWidth - button.offsetWidth) / 2
    }
    const observer = new ResizeObserver(center)
    observer.observe(node)
    center()
    return () => observer.disconnect()
  }, [points])
  if (!selected || points.length < 2) return null
  const position = (n: number) => n * 10 + '%'
  return (
    <figure className="history">
      <figcaption className="history-top">
        <h2>You and the IMDb audience</h2>
        <small><i/>Your average<i/>IMDb average</small>
      </figcaption>
      <div className="history-plot">
        <div className="history-axis">{[10,8,6,4,2,0].map(n => <span key={n}>{n}</span>)}</div>
        <div className="history-scroll" ref={scroller}>
          <div className="history-grid" style={{minWidth: points.length * 41}}>
            {points.map(p => (
              <button key={p.year} aria-pressed={p.year === selected.year}
                aria-label={p.year + ', you ' + p.mine.toFixed(2) + ', IMDb ' + p.imdb.toFixed(2)}
                onClick={() => setPinned(p.year)} onFocus={() => setPinned(p.year)}>
                <span className="dumbbell">
                  <i style={{bottom: position(Math.min(p.mine,p.imdb)), height: position(Math.abs(p.gap))}}/>
                  <b style={{bottom: position(p.mine), marginLeft: Math.abs(p.gap) < .65 ? -5 : 0}}/>
                  <b style={{bottom: position(p.imdb), marginLeft: Math.abs(p.gap) < .65 ? 5 : 0}}/>
                </span>
                {p.year}
              </button>
            ))}
          </div>
        </div>
      </div>
      <p aria-live="polite"><strong>{selected.year}</strong> · {selected.count} {selected.count === 1 ? 'title' : 'titles'} · You {selected.mine.toFixed(2)} · IMDb {selected.imdb.toFixed(2)} · Gap {selected.gap > 0 ? '+' : ''}{selected.gap.toFixed(2)}</p>
      <small>Pick a year to see both averages for the same titles. IMDb scores come from your export and may have changed since you rated them.</small>
    </figure>
  )
}
