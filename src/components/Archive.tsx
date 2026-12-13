import { Clapperboard, Printer } from 'lucide-react'
import { useMemo } from 'react'
import type { IMDBRating } from '../types'
import { pairedHistory } from '../insights'

const pageSize = 7

function buildArchive(ratings: IMDBRating[]) {
  const groups = new Map<number, IMDBRating[]>()
  let tens = 0
  let sum = 0
  for (const r of ratings) {
    const year = Number(r.DateRated.slice(0,4))
    if (!groups.has(year)) groups.set(year, [])
    groups.get(year)!.push(r)
    sum += r.YourRating
    if (r.YourRating === 10) tens++
  }
  const years = [...groups].sort(([a],[b]) => a-b).map(([year, rows]) => ({
    year,
    count: rows.length,
    mean: rows.reduce((s,r) => s + r.YourRating, 0) / rows.length,
    top: rows.sort((a,b) => b.YourRating - a.YourRating || b.IMDbRating - a.IMDbRating).slice(0,3),
  }))
  const pages = Array.from({length:Math.ceil(years.length/pageSize)}, (_,i) => years.slice(i*pageSize,(i+1)*pageSize))
  return { years, pages, tens, mean: sum / ratings.length, history: pairedHistory(ratings) }
}

export function Archive({ratings, format}: {ratings: IMDBRating[]; format: string}) {
  const { years, pages, tens, mean, history } = useMemo(() => buildArchive(ratings), [ratings])
  if (!years.length) return null
  const range = years.length > 1 ? years[0].year + ' — ' + years.at(-1)!.year : years[0].year
  const labelStep = Math.max(1, Math.ceil(history.length / 14))
  const busiest = years.reduce((a,b) => a.count >= b.count ? a : b)
  const header = (n: number) => <header>
    <Clapperboard size={25}/> IMDb Wrapped <span>{format || 'All titles'} &nbsp; / &nbsp; {range}</span>
    <b>{String(n).padStart(2,'0')}</b>
  </header>
  return (
    <>
      <div className="print-invite">
        <div><h2>My screen archive</h2><small>{range} · {ratings.length} ratings · {pages.length + 1} A4 pages</small></div>
        <button className="action secondary" onClick={() => window.print()}><Printer size={17}/>Print archive / PDF</button>
      </div>
      <section className="archive" aria-label="Printable ratings archive">
        <article>
          {header(1)}
          <h1>My life <em>on screen.</em></h1>
          <div className="archive-totals">
            <div><b>{ratings.length}</b>Ratings</div>
            <div><b>{years.length}</b>{years.length === 1 ? 'Year' : 'Years'}</div>
            <div><b>{mean.toFixed(2)}</b>Average</div>
            <div><b>{tens}</b>Perfect tens</div>
          </div>
          {history.length >= 2 && <div className="archive-trend">
            <h2>How my scores compare</h2>
            <div className="archive-key"><b>● &nbsp; My average</b><b>● &nbsp; IMDb average</b></div>
            <div className="plot-area">
              {[0,2,4,6,8,10].map(n => <span key={n} style={{bottom:n*10+'%'}}>{n}</span>)}
              <svg viewBox="0 0 680 260" preserveAspectRatio="none" aria-hidden>
                {(['mine','imdb'] as const).map(field => {
                  const points = history.map((row,i) => [16 + i/(history.length-1)*648, (10-row[field])*26])
                  return <g key={field} color={field === 'mine' ? '#c34120' : '#096c66'}>
                    <polyline points={points.map(p => p.join(',')).join(' ')} stroke="currentColor" fill="none" strokeWidth="3"/>
                    {points.map(([x,y],i) => <circle key={i} cx={x} cy={y} r="5" fill="currentColor"/>)}
                  </g>
                })}
              </svg>
              {history.map((row,i) => (history.length - i - 1) % labelStep === 0 &&
                <b key={row.year} style={{left: (16+i/(history.length-1)*648)/6.8+'%'}}>{row.year}</b>)}
            </div>
            <p>Each pair uses the same titles, grouped by the date I rated them. IMDb averages are from the export. Titles without an IMDb score are left out of this chart.</p>
          </div>}
          <div className="archive-highlight">
            <div><small>Most ratings</small><b>{busiest.year}</b></div>
            <div><strong>{busiest.count} {busiest.count === 1 ? 'rating' : 'ratings'}</strong><p>Top pick · {busiest.top[0].Title}</p></div>
          </div>
          <footer>Personal collection <span>{range}</span></footer>
        </article>
        {pages.map((page,i) => <article key={page[0].year}>
          {header(i+2)}
          <h1>Top picks <em>by year.</em></h1>
          <p>Up to three titles per year, ordered by my rating and then IMDb score.</p>
          <div className="archive-list">
            {page.map(row => <div key={row.year} className="year-row">
              <div><b>{row.year}</b><small>{row.count} rated · {row.mean.toFixed(1)} avg</small></div>
              <ol>{row.top.map(r => <li key={r.const}><span>{r.Title}</span><strong>★ {r.YourRating}</strong></li>)}</ol>
            </div>)}
          </div>
          <footer>Personal collection <span>{range}</span></footer>
        </article>)}
      </section>
    </>
  )
}
