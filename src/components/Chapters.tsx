import { Star } from 'lucide-react'
import { Ranking, List, Columns } from './slides/Charts'
import type { ReactNode } from 'react'
import type { MovieMetadata, WrappedData } from '../types'
import { Poster } from './Poster'
import { Summary } from './slides/Summary'

type Posters = Record<string, MovieMetadata>

export function chapters(data: WrappedData, metadata: Posters) {
  const { year, contrarianMovies, lowestRatedMovies, topRatedMovies, topGenres, topDirectors, mediaDiet,
    totalTitles, averageRating, activeDay, totalRuntime, oldestTitle, newestTitle } = data
  const slides = [{name: 'Cover', view: <div className="story-cover"><Poster data={data}/></div>}]
  const add = (name: string, tone: string, title: string, content: ReactNode, caption: string) => {
    slides.push({ name, view:
      <article className={'chapter ' + tone}>
        <div className="chapter-top"><span>{year} / {name}</span><Star fill="currentColor"/></div>
        <h2>{title}</h2>
        <div className="chapter-main">{content}</div>
        <p>{caption}</p>
      </article>
    })
  }
  const count = (n: number) => n + (n === 1 ? ' title' : ' titles')
  add('Stats', 'teal', 'The numbers',
    <div className="big-number"><b>{totalTitles}</b> {totalTitles === 1 ? 'title rated' : 'titles rated'}
      {totalRuntime > 0 && <strong>{Math.floor(totalRuntime / 60)}h {totalRuntime % 60}m of listed runtime</strong>}
    </div>, activeDay.day + ' was your busiest day of the week. You rated ' + count(activeDay.count) + ' on ' + activeDay.day + 's.')
  add('Favorites', 'rust', 'Top billing', <Ranking movies={topRatedMovies} metadata={metadata}/>,
    'Your highest ratings, with ties broken by IMDb score.')
  const low = lowestRatedMovies.filter(movie => movie.YourRating < averageRating)
  if (low.length) add('Lowest ratings', 'plum', 'Less your thing', <Ranking movies={low} metadata={metadata}/>,
    'Your lowest scores below your own average of ' + averageRating.toFixed(1) + '.')
  for (const above of [true, false]) {
    const movies = contrarianMovies.filter(row => above ? row.diff > 0 : row.diff < 0).map(row => row.movie)
    if (!movies.length) continue
    add(above ? 'Underrated' : 'Overrated', above ? 'blue' : 'rust', above ? 'You liked it more' : 'You liked it less',
      <Ranking movies={movies} metadata={metadata} compare/>, 'Your score on the right. The gap below each title compares it with the IMDb average.')
  }
  add('Persona', 'honey', data.ratingPersona,
    <div className="big-number"><b>{averageRating.toFixed(1)}</b>average out of 10</div>,
    'You gave ' + count(data.ratingsDistribution[10] ?? 0) + ' a perfect ten.')
  if (mediaDiet.some(row => row.type !== 'Unknown')) add('Formats', 'teal', 'On your screen',
    <List entries={mediaDiet.map(item => ({label: item.type, count: item.count}))}/>,
    count(mediaDiet[0].count) + ' in your most rated format.')
  if (topDirectors.length) add('Directors', 'blue', 'Behind the lens',
    <List entries={topDirectors.map(d => ({label: d.name, count: d.count}))}/>,
    'Each credited director gets a count, including co-directors.')
  if (topGenres.length) add('Genres', 'rust', 'In the mix',
    <List entries={topGenres.map(g => ({label: g.genre, count: g.count}))}/>,
    'A title can count toward more than one genre.')
  const decades = Object.entries(data.decadeDistribution).map(([label, count]) => ({label, count})).sort((a,b) => b.count - a.count)
  if (decades.length) add('Decades', 'plum', 'Out of time', <List entries={decades}/>,
    'The release decades that showed up most in your ratings.')
  const months = Object.entries(data.monthlyStats)
  const [peak, volume] = months.reduce((a,b) => a[1] >= b[1] ? a : b)
  add('Months', 'blue', peak, <Columns entries={months.map(([name,count]) => ({label: name.slice(0, 3), count}))}/>,
    'You rated ' + count(volume) + ' in ' + peak + ', a high for the year.')
  if (oldestTitle.Year > 0 && newestTitle.Year > oldestTitle.Year) {
    add('Time machine', 'teal', (newestTitle.Year - oldestTitle.Year) + ' years apart',
      <div className="time-pair">{[oldestTitle, newestTitle].map(m => <div key={m.const}><b>{m.Year}</b><strong>{m.Title || m.const}</strong></div>)}</div>,
      'Your oldest and newest picks by release year.')
  }
  add('Ratings', 'rust', 'Your scale',
    <Columns entries={Array.from({length: 10}, (_, i) => ({label:String(i+1), count:data.ratingsDistribution[i+1] ?? 0}))}/>,
    'How often you gave each score, from one star to ten.')
  slides.push({name: 'Summary', view: <Summary data={data}/>})
  return slides
}
