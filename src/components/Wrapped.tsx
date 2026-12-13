import { useEffect, useMemo, useRef, useState } from 'react'
import { ChartColumn, ChevronLeft, ChevronRight, Download, Film, Image, LoaderCircle, Share2, X } from 'lucide-react'
import type { IMDBRating, MovieMetadata, WrappedData } from '../types'
import { captureSlide, downloadSlide, publicSite, shareSlide } from '../share'
import { inYear } from '../insights'
import { Appearance } from './Appearance'
import { chapters } from './Chapters'
import { Explore } from './Explore'
import { Studio } from './Studio'

interface WrappedProps {
  data: WrappedData
  ratings: IMDBRating[]
  years: number[]
  onYear: (year: number) => void
  formats: string[]
  format: string
  onFormat: (format: string) => void
  original: boolean
  onOriginal?: (original: boolean) => void
  onClose: () => void
  demo: boolean
  metadata: Record<string, MovieMetadata>
}

const siteHost = publicSite().host
const modes = { Story: Film, Explore: ChartColumn, Poster: Image }

export function Wrapped(props: WrappedProps) {
  const {data, years, ratings, onYear, demo, onClose, formats, format, original, onOriginal} = props
  const [studioOpened, setStudioOpened] = useState(false)
  const [mode, setMode] = useState('Story')
  const rows = useMemo(() => inYear(ratings, data.year), [ratings, data.year])
  const key = data.year + format

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [mode])

  useEffect(() => {
    function exit(event: KeyboardEvent) {
      if (event.key === 'Escape' && !(event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement)) onClose()
    }
    window.addEventListener('keydown', exit)
    return () => window.removeEventListener('keydown', exit)
  }, [onClose])

  return (
    <main className="recap">
      <header className="work-header">
        <div className="wide toolbar">
          <button onClick={onClose} aria-label="Close recap" className="return"><X size={19}/>{demo ? 'Exit demo' : 'Close'}</button>
          <nav aria-label="Recap views">
            {Object.entries(modes).map(([label, Icon]) =>
              <button key={label} onClick={() => {
                if (label === 'Poster') setStudioOpened(true)
                setMode(label)
              }} aria-pressed={mode === label}>
                <Icon size={17}/>{label}
              </button>
            )}
          </nav>
          <Appearance/>
        </div>
        <div className="wide filters">
          <select value={data.year} onChange={e => onYear(Number(e.target.value))} aria-label="Rating year">
            {years.map(year => <option key={year}>{year}</option>)}
          </select>
          {formats.length > 1 && <select value={format} aria-label="Title type" onChange={e => props.onFormat(e.target.value)}>
            <option value="">All types</option>
            {formats.map(type => <option key={type}>{type}</option>)}
          </select>}
          {onOriginal && <label><input type="checkbox" checked={original} onChange={e => onOriginal(e.target.checked)}/>Original titles</label>}
          <span>{demo ? 'Sample' : 'Your export'} · {ratings.length.toLocaleString()} ratings</span>
        </div>
      </header>
      {mode === 'Story' && <Story key={'story' + key} {...props}/>}
      {mode === 'Explore' && <Explore format={format} key={'explore' + key} data={data} years={years} ratings={ratings}/>}
      {studioOpened && <Studio key={'studio' + key} active={mode === 'Poster'} data={data} rows={rows}/>}
    </main>
  )
}

function Story({data, metadata, demo, format, original}: WrappedProps) {
  const [index, setIndex] = useState(0)
  const frame = useRef<HTMLDivElement>(null)
  const slides = chapters(data, metadata)
  const last = slides.length - 1
  const { name, view } = slides[index]

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.target instanceof HTMLSelectElement || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'ArrowLeft') setIndex(i => Math.max(0, i - 1))
      if (event.key === 'ArrowRight') setIndex(i => Math.min(last, i + 1))
    }
    window.addEventListener('keydown', navigate)
    return () => window.removeEventListener('keydown', navigate)
  }, [last])

  return (
    <section className="story">
      <aside>
        <h1>{data.year} <span>in review</span></h1>
        <p>{data.totalTitles} {data.totalTitles === 1 ? 'rating' : 'ratings'}{format && ' · ' + format}</p>
        <nav aria-label="Chapters">
          {slides.map((slide, i) => (
            <button key={slide.name} aria-current={index === i ? 'step' : undefined} onClick={() => setIndex(i)}>
              <span>{String(i + 1).padStart(2, '0')}</span>{slide.name}
            </button>
          ))}
        </nav>
      </aside>
      <div className="viewer">
        <div className="story-progress">
          {slides.map((slide, i) => (
            <button key={slide.name} aria-current={index === i ? 'step' : undefined} aria-label={'Go to ' + slide.name}
              className={i <= index ? 'seen' : ''} title={slide.name} onClick={() => setIndex(i)}/>
          ))}
        </div>
        <div className="stage">
          <div className="arrival" key={name}>
            <div className="frame" ref={frame}>
              <div className="frame-view">{view}</div>
              <div className="imprint">{demo && 'Demo · '}{data.year} · {siteHost}</div>
            </div>
          </div>
          <div className="tap-zones" aria-hidden="true">
            <div onClick={() => setIndex(Math.max(0, index - 1))}/>
            <div onClick={() => setIndex(Math.min(last, index + 1))}/>
          </div>
        </div>
        <nav className="story-nav" aria-label="Story controls">
          <button className="direction" aria-label="Previous slide" disabled={index === 0} onClick={() => setIndex(index - 1)}><ChevronLeft/></button>
          <div className="slide-info" aria-live="polite"><strong>{name}</strong><span>{index + 1} / {slides.length}</span></div>
          <button className="direction" aria-label="Next slide" disabled={index === last} onClick={() => setIndex(index + 1)}><ChevronRight/></button>
        </nav>
        <ExportControls key={name + original} frame={frame} name={name} year={data.year} metadata={metadata}/>
        <button className="skip" onClick={() => setIndex(index === last ? 0 : last)}>{index === last ? 'Replay' : 'Summary'}</button>
      </div>
    </section>
  )
}

interface ExportProps {
  frame: React.RefObject<HTMLDivElement | null>
  name: string
  year: number
  metadata: WrappedProps['metadata']
}

function ExportControls({ frame, name, year, metadata }: ExportProps) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const canShare = typeof navigator.share === 'function'
  const cachedTheme = useRef<string | undefined>(undefined)
  const ready = useRef<Promise<Blob> | undefined>(undefined)

  // Prepare the image after the entrance animation so the native share sheet
  // can open within the user gesture. Desktop downloads are generated on demand.
  useEffect(() => {
    const node = frame.current
    const timer = setTimeout(() => {
      if (node && canShare) {
        cachedTheme.current = document.documentElement.dataset.theme
        ready.current = captureSlide(node)
        ready.current.catch(() => { ready.current = undefined })
      }
    }, 950)
    return () => {
      clearTimeout(timer)
      ready.current = undefined
    }
  }, [frame, canShare, metadata])

  async function save(share: boolean) {
    const node = frame.current
    if (busy || !node) return
    setMessage('')
    setBusy(true)
    try {
      const fileName = 'imdb-wrapped-' + year + '-' + name.toLowerCase().replaceAll(' ', '-') + '.png'
      const cached = cachedTheme.current === document.documentElement.dataset.theme ? ready.current : undefined
      const blob = await (cached ?? captureSlide(node))
      const result = share ? await shareSlide(blob, fileName, year) : downloadSlide(blob, fileName)
      if (result === 'downloaded') setMessage('Saved a PNG instead. Your device could not share this file.')
    } catch {
      setMessage('Could not save this slide. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="export-controls">
      <button className="action primary" onClick={() => save(false)} disabled={busy}>
        {busy ? <LoaderCircle size={18} className="animate-spin"/> : <Download size={18}/>}Save PNG
      </button>
      {canShare && <button className="action secondary" onClick={() => save(true)} disabled={busy}><Share2 size={17}/>Share</button>}
      {message && <p role="status">{message}</p>}
    </div>
  )
}
