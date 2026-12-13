import { expect, test } from 'bun:test'
import { parseIMDBCSV, getWrappedData } from '../src/imdbParser'
import { inYear, findRatings, pairedHistory, genreShift } from '../src/insights'

const header = 'Const,Your Rating,Date Rated,Title,Original Title,Genres,IMDb Rating'
const rows = parseIMDBCSV([
  header,
  'tt01,9,2025-03-01,Uno,One,Drama,7',
  'tt02,3,2026-01-01,Dos,Two,Crime,7',
  'tt03,10,2026-01-02,Tres,Three,Drama,',
  'tt04,5,2026-12-31,Cuatro,Four,Drama,8',
  'tt05,8.5,2026-03-01,Cinco,Five,Drama,8',
  'tt06,9,2026-03-01invalid,Seis,Six,Drama,8',
].join('\n'))

test('preserves both titles and rejects fractional scores and malformed dates', () => {
  expect(rows).toHaveLength(4)
  expect(rows[0]).toMatchObject({Title: 'Uno', OriginalTitle: 'One'})
  expect(getWrappedData(rows, 2026)?.totalTitles).toBe(3)
})

test('history uses the same set of titles for both means and keeps the full recap intact', () => {
  expect(pairedHistory(rows)).toEqual([
    {year:2025, count:1, mine:9, imdb:7, gap:2},
    {year:2026, count:2, mine:4, imdb:7.5, gap:-3.5},
  ])
  expect(getWrappedData(rows, 2026)?.averageRating).toBe(6)
})

test('filters calendar months and both title languages and sorts missing comparisons last', () => {
  const current = inYear(rows, 2026)
  expect(findRatings(current, 1, ' TW ', 'rating').map(r => r.Title)).toEqual(['Dos'])
  expect(findRatings(current, 12, 'drama', 'rating').map(r => r.Title)).toEqual(['Cuatro'])
  expect(findRatings(current, null, '', 'gap').map(r => r.Title)).toEqual(['Dos', 'Cuatro', 'Tres'])
})

test('genre shifts use the share of titles with usable genres and avoid duplicate labels', () => {
  const make = (n: number, Genres: string) => Array.from({length:n}, () => ({...rows[0], Genres}))
  const current = [...make(5, 'Drama, Drama'), ...make(5, 'Mystery'), ...make(2,'')]
  const baseline = make(5, 'Drama')
  expect(genreShift(current, baseline)).toEqual({genre:'Drama', now:5, then:5, total:10, base:5, change:-0.5})
  expect(genreShift(current, make(4,'Drama'))).toBeNull()
  expect(genreShift(current, current)).toBeNull()
})
