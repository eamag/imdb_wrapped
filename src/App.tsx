import { useEffect, useMemo, useRef, useState } from 'react'
import { Landing } from './components/Landing'
import { Wrapped } from './components/Wrapped'
import { demoCSV } from './demo'
import { getRatingYears, getWrappedData, parseIMDBCSV } from './imdbParser'
import { fetchMovieMetadata, getTMDBApiKey } from './tmdb'
import type { IMDBRating, MovieMetadata, WrappedData } from './types'

const TMDB_CONCURRENCY = 4

// Content-level validation with actionable messages: distinguishes a
// non-CSV file, an IMDb watchlist export (no "Your Rating" / "Date Rated"
// columns) and a ratings export that is missing the columns we need.
const validateCSV = (text: string): string | null => {
  if (text.trim() === '') {
    return 'The file is empty. Export your ratings from imdb.com/exports and upload the resulting ratings.csv.'
  }
  if (text.includes('\u0000') || /^\s*</.test(text)) {
    return "This doesn't look like a CSV file. Upload the ratings.csv you downloaded from imdb.com/exports."
  }
  const header = text.trimStart().slice(0, 1024).split(/\r?\n/, 1)[0].toLowerCase().replace(/[\s_]/g, '')
  if (!header.includes(',')) {
    return "This doesn't look like a CSV file. Upload the ratings.csv you downloaded from imdb.com/exports."
  }
  if (!header.includes('yourrating') || !header.includes('daterated')) {
    if (header.includes('const') && (header.includes('created') || header.includes('modified'))) {
      return 'This looks like your IMDb watchlist export, not your ratings. Go to imdb.com/exports and download "Your ratings" (ratings.csv), not your watchlist.'
    }
    return 'This CSV is missing the "Your Rating" and "Date Rated" columns. Make sure it is the ratings export from imdb.com/exports.'
  }
  return null
}

// Titles the wrapped slides highlight for the chosen year.
const neededIds = (data: WrappedData): string[] => {
  const titles = [
    ...data.topRatedMovies,
    ...data.lowestRatedMovies,
    ...data.contrarianMovies.map((entry) => entry.movie),
  ]
  return [...new Set(titles.map((title) => title?.const).filter((id): id is string => Boolean(id)))]
}

function App() {
  const [ratings, setRatings] = useState<IMDBRating[] | null>(null)
  const [format, setFormat] = useState('')
  const [original, setOriginal] = useState(false)
  const [year, setYear] = useState(0)
  const [demo, setDemo] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [metadata, setMetadata] = useState<Record<string, MovieMetadata>>({})

  const formats = useMemo(() => Array.from(new Set(ratings?.map(r => r.TitleType).filter(Boolean))).sort(), [ratings])
  const hasOriginals = useMemo(() => ratings?.some(r => r.OriginalTitle && r.OriginalTitle !== r.Title), [ratings])
  const selected = useMemo(() => {
    const rows = ratings?.filter(r => !format || r.TitleType === format) ?? []
    return original ? rows.map(r => ({...r, Title: r.OriginalTitle || r.Title})) : rows
  }, [ratings, format, original])
  const years = useMemo(() => getRatingYears(selected), [selected])
  const selectedYear = years.includes(year) ? year : years[0]

  const apiKey = useMemo(() => getTMDBApiKey(), [])

  const data = useMemo(
    () => selectedYear ? getWrappedData(selected, selectedYear) : null,
    [selected, selectedYear],
  )

  // Artwork bookkeeping: one attempt per title per session; in-flight runs
  // are aborted on year switch or close, so no stale state can land.
  const attemptedRef = useRef<Set<string>>(new Set())

  const loadRatings = (text: string, isDemo: boolean) => {
    setBusy(true)
    try {
      const validationError = validateCSV(text)
      if (validationError) {
        setError(validationError)
        return
      }
      const parsed = parseIMDBCSV(text.trimStart())
      const parsedYears = getRatingYears(parsed)
      if (parsedYears.length === 0) {
        setError(
          isDemo
            ? 'The demo data failed to load.'
            : 'No valid ratings found. Each row needs a title ID (e.g. tt0111161), your rating (1-10) and a rating date.',
        )
        return
      }
      setRatings(parsed)
      setYear(parsedYears[0])
      setDemo(isDemo)
      setError('')
    } finally {
      setBusy(false)
    }
  }

  const handleFile = async (file: File) => {
    setError('')
    setBusy(true)
    try {
      loadRatings(await file.text(), false)
    } catch {
      setError('Could not read the file. Please re-download your ratings export from imdb.com/exports and try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleDemo = () => loadRatings(demoCSV, true)

  const handleClose = () => {
    setRatings(null)
    setFormat('')
    setOriginal(false)
    setYear(0)
    setDemo(false)
    setMetadata({})
    attemptedRef.current.clear()
    setError('')
  }

  // Fetch posters for featured titles with bounded concurrency. Failures
  // fall back to the locally parsed data and never block the recap.
  useEffect(() => {
    if (!data || !apiKey) return
    const queue = neededIds(data).filter((id) => !attemptedRef.current.has(id))
    if (queue.length === 0) return

    const controller = new AbortController()

    const worker = async () => {
      while (queue.length > 0) {
        const id = queue.shift()
        if (!id) break
        const meta = await fetchMovieMetadata(id, apiKey, controller.signal)
        if (controller.signal.aborted) return
        attemptedRef.current.add(id)
        if (meta) {
          setMetadata((prev) => (prev[id] ? prev : { ...prev, [id]: meta }))
        }
      }
    }

    void Promise.all(Array.from({ length: Math.min(TMDB_CONCURRENCY, queue.length) }, worker))

    return () => {
      controller.abort()
    }
  }, [data, apiKey])

  return (
    <div className="app">
      {data && ratings ? (
        <Wrapped
          ratings={selected}
          format={format}
          formats={formats}
          onFormat={setFormat}
          original={original}
          onOriginal={hasOriginals ? setOriginal : undefined}
          data={data}
          years={years}
          onYear={setYear}
          onClose={handleClose}
          demo={demo}
          metadata={metadata}
        />
      ) : (
        <Landing
          onFile={handleFile}
          onDemo={handleDemo}
          error={error}
          busy={busy}
          postersAvailable={Boolean(apiKey)}
        />
      )}
    </div>
  )
}

export default App
