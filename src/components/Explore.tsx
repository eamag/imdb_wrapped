import { Archive } from './Archive'
import { History } from './History'
import { useMemo, useState } from 'react'
import { ArrowUpRight, Search, Star } from 'lucide-react'
import type { IMDBRating, WrappedData } from '../types'
import { getWrappedData } from '../imdbParser'
import { findRatings, genreShift, inYear } from '../insights'

interface ExploreProps {
  data: WrappedData
  ratings: IMDBRating[]
  years: number[]
  format: string
}

export function Explore({data, ratings, years, format}: ExploreProps) {
  const alternatives = years.filter(year => year !== data.year)
  const [compare, setCompare] = useState<number | undefined>(alternatives.find(y => y < data.year) ?? alternatives[0])
  const [month, setMonth] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('rating')
  const [limit, setLimit] = useState(10)
  const rows = useMemo(() => inYear(ratings, data.year), [ratings, data.year])
  const baseline = useMemo(() => compare ? getWrappedData(ratings, compare) : null, [ratings, compare])
  const shift = useMemo(() => compare ? genreShift(rows, inYear(ratings, compare)) : null, [rows, ratings, compare])
  const results = useMemo(() => findRatings(rows, month, query, sort), [rows, month, query, sort])
  const entries = Object.entries(data.monthlyStats)
  const max = Math.max(...Object.values(data.monthlyStats), ...Object.values(baseline?.monthlyStats ?? {}))
  const minutes = data.totalRuntime
  const runtime = (n: number) => n ? Math.floor(n / 60) + 'h ' + n % 60 + 'm' : '—'
  const metrics = [
    ['Titles rated', data.totalTitles, baseline?.totalTitles],
    ['Average score', data.averageRating.toFixed(1), baseline?.averageRating.toFixed(1)],
    ['Listed runtime', runtime(minutes), runtime(baseline?.totalRuntime ?? 0)],
    ['Perfect tens', data.ratingsDistribution[10] ?? 0, baseline?.ratingsDistribution[10] ?? 0],
  ]
  return (
    <section className="explore wide">
      <div className="section-title">
        <h1>In focus<span>.</span></h1>
        {alternatives.length > 0 && <label>Compare with
          <select value={compare ?? 0} onChange={e => setCompare(Number(e.target.value))}>
            {alternatives.map(year => <option key={year}>{year}</option>)}
            <option value="0">None</option>
          </select>
        </label>}
      </div>
      <div className="metrics">
        {metrics.map(([label, value, prev]) =>
          <div key={label}><h2>{label}</h2><strong>{value}</strong>
            {baseline && <small>{prev} in {baseline.year}</small>}
          </div>
        )}
      </div>
      <div className="insight-layout">
        <figure className="comparison">
          <figcaption>
            <h2>Ratings by month</h2>
            <span>{data.year}</span>{baseline && <span>{baseline.year}</span>}
          </figcaption>
          <div className="month-chart">
            {entries.map(([name, count], i) => {
              const prev = baseline?.monthlyStats[name] ?? 0
              const description = name + ' ' + data.year + ', ' + count + ' ratings' + (baseline ? ' vs ' + prev + ' in ' + compare : '')
              return (
                <button key={name} aria-label={description} title={description} aria-pressed={month === i+1}
                  onClick={() => { setMonth(month === i+1 ? null : i+1); setLimit(10) }}>
                  <span className="pair">
                    <span style={{height: count/max * 100 + '%'}}><b>{count || ''}</b></span>
                    {baseline && <span style={{height: prev/max * 100 + '%'}}/>}
                  </span>
                  <span>{name.slice(0,3)}</span>
                </button>
              )
            })}
          </div>
          <p aria-live="polite">{month === null ? 'Select a month to filter the list below.' :
            entries[month-1][0] + ' · ' + entries[month-1][1] + ' ratings in ' + data.year +
            (baseline ? ' vs ' + baseline.monthlyStats[entries[month-1][0]] + ' in ' + compare : '')}
            {month !== null && <button className="jump" onClick={() => document.getElementById('titles')?.scrollIntoView()}>Show titles ↓</button>}
          </p>
        </figure>
        <aside>
          {shift ? <>
            <h2>Biggest genre shift</h2>
            <strong>{shift.genre} {shift.change > 0 ? '↗' : '↘'}</strong>
            <p>{shift.genre} went from <b>{shift.then} of {shift.base}</b> titles in {compare} to <b>{shift.now} of {shift.total}</b> in {data.year}.</p>
            <small>Share of titles with listed genres. Each title may have multiple genres.</small>
          </> : <>
            <h2>Highest rated</h2>
            <strong>{data.topRatedMovies[0].Title || data.topRatedMovies[0].const}</strong>
            <p>You gave it {data.topRatedMovies[0].YourRating}/10.</p>
            {baseline && <small>Top pick in {baseline.year} · {baseline.topRatedMovies[0].Title || baseline.topRatedMovies[0].const}</small>}
          </>}
        </aside>
      </div>
      <History ratings={ratings} year={data.year}/>
      <Archive ratings={ratings} format={format}/>
      <div className="library-head" id="titles">
        <h2>{month ? entries[month-1][0] + ' ' : ''}{data.year} titles ({results.length})</h2>
        {month && <button onClick={() => setMonth(null)}>All months</button>}
        <label><Search size={16}/><input type="search" placeholder="Title, director or genre" aria-label="Search ratings"
          value={query} onChange={e => { setQuery(e.target.value); setLimit(10) }}/></label>
        <select aria-label="Sort titles" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="rating">Top rated</option>
          <option value="recent">Last rated</option>
          <option value="gap">Biggest gaps</option>
        </select>
      </div>
      {!results.length && <p className="empty">No matching titles. Try a different month or search.</p>}
      <ul className="library">
        {results.slice(0,limit).map(r => (
          <li key={r.const}>
            <div>
              <a href={'https://www.imdb.com/title/' + r.const + '/'} target="_blank" rel="noreferrer">{r.Title || r.const} <ArrowUpRight size={15}/></a>
              <small>{[r.Year, r.Directors, r.Genres.replace(/,\s*/g, ', ')].filter(Boolean).join(' · ')}</small>
            </div>
            <time>{r.DateRated}</time>
            <span>IMDb {r.IMDbRating || '—'}</span>
            <strong><Star size={15} fill="currentColor"/>{r.YourRating}</strong>
          </li>
        ))}
      </ul>
      {results.length > limit && <button className="action secondary" onClick={() => setLimit(limit+30)}>Show more titles</button>}
      <p className="method">Years and months use the date you rated each title. Runtime adds the listed durations where available. It can include series and episodes.</p>
    </section>
  )
}
