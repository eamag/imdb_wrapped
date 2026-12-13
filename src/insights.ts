import type { IMDBRating } from './types'

export function inYear(ratings: IMDBRating[], year: number) {
  return ratings.filter(r => r.DateRated.startsWith(year + '-'))
}

function frequencies(rows: IMDBRating[]) {
  const counts = new Map<string, number>()
  let known = 0
  for (const row of rows) {
    const genres = new Set(row.Genres.split(',').map(g => g.trim()).filter(Boolean))
    if (genres.size) known++
    for (const genre of genres) counts.set(genre, (counts.get(genre) ?? 0) + 1)
  }
  return { counts, known }
}

// Compare shares, since the two years can contain very different numbers of ratings.
export function genreShift(current: IMDBRating[], baseline: IMDBRating[]) {
  const a = frequencies(current)
  const b = frequencies(baseline)
  if (a.known < 5 || b.known < 5) return null
  const changes = Array.from(new Set([...a.counts.keys(), ...b.counts.keys()]), genre => {
    const now = a.counts.get(genre) ?? 0
    const then = b.counts.get(genre) ?? 0
    return { genre, now, then, total: a.known, base: b.known, change: now / a.known - then / b.known }
  }).filter(g => Math.max(g.now, g.then) >= 2 && Math.abs(g.change) >= .005)
  return changes.sort((x, y) => Math.abs(y.change) - Math.abs(x.change))[0] ?? null
}

export function findRatings(rows: IMDBRating[], month: number | null, query: string, sort: string) {
  const search = query.trim().toLowerCase()
  return rows.filter(row => {
    if (month != null && Number(row.DateRated.slice(5, 7)) !== month) return false
    return !search || [row.Title, row.OriginalTitle ?? '', row.Directors, row.Genres].some(s => s.toLowerCase().includes(search))
  }).sort((a,b) => {
    if (sort === 'rating') return b.YourRating - a.YourRating || a.Title.localeCompare(b.Title)
    if (sort === 'gap') {
      const gap = (r: IMDBRating) => r.IMDbRating ? Math.abs(r.YourRating - r.IMDbRating) : -1
      return gap(b) - gap(a)
    }
    return b.DateRated.localeCompare(a.DateRated)
  })
}

// Use only shared observations. A missing IMDb score must exclude that title
// from both means, or a change in metadata coverage can look like a taste shift.
export function pairedHistory(ratings: IMDBRating[]) {
  const annual = new Map<number, {count: number; mine: number; imdb: number}>()
  for (const r of ratings) {
    if (!r.IMDbRating) continue
    const year = Number(r.DateRated.slice(0,4))
    const totals = annual.get(year) ?? {count: 0, mine: 0, imdb: 0}
    totals.count++
    totals.mine += r.YourRating
    totals.imdb += r.IMDbRating
    annual.set(year, totals)
  }
  return Array.from(annual, ([year, {count, mine, imdb}]) => ({
    year, count, mine: mine / count, imdb: imdb / count, gap: (mine - imdb) / count,
  })).sort((a,b) => a.year - b.year)
}
