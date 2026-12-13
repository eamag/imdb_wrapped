import { useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Clapperboard, Github, Heart, LockKeyhole, Play, Upload } from 'lucide-react'
import { Appearance } from './Appearance'
import { Poster } from './Poster'
import { demoCSV } from '../demo'
import { getWrappedData, parseIMDBCSV } from '../imdbParser'

interface LandingProps {
  onFile: (file: File) => void
  onDemo: () => void
  busy: boolean
  error: string
  postersAvailable?: boolean
}

const sample = getWrappedData(parseIMDBCSV(demoCSV), new Date().getFullYear())

export function Landing({ onFile, onDemo, busy, error, postersAvailable }: LandingProps) {
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  return (
    <div className="landing"
      onDragOver={event => {
        event.preventDefault()
        if (event.dataTransfer.types.includes('Files')) setDragging(true)
      }}
      onDragLeave={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
      }}
      onDrop={event => {
        event.preventDefault()
        setDragging(false)
        const file = event.dataTransfer.files[0]
        if (file && !busy) onFile(file)
      }}
    >
      {dragging && <div className="drop-hint"><Upload size={42}/>Drop your ratings CSV here</div>}
      <header className="masthead page-width">
        <div className="wordmark"><Clapperboard aria-hidden size={28} strokeWidth={2.4}/>IMDb Wrapped</div>
        <nav aria-label="Main">
          <a href="#guide">How it works <ArrowDown size={15}/></a>
          <Appearance/>
          <a href="https://github.com/eamag/imdb_wrapped" aria-label="Source on GitHub" title="Source on GitHub"><Github size={21}/></a>
        </nav>
      </header>
      <main className="page-width">
        <section className="hero">
          <div className="pitch">
            <h1>Your year<br/><span>in movies.</span></h1>
            <p className="dek">Turn your IMDb ratings into a story. See how your taste changed, then make a movie poster starring your favorites.</p>
            <div className="actions">
              <input hidden ref={input} type="file" accept=".csv,text/csv" aria-label="IMDb ratings CSV"
                onChange={event => {
                  const file = event.target.files?.[0]
                  event.target.value = ''
                  if (file) onFile(file)
                }}
              />
              <button disabled={busy} className="action primary" onClick={() => input.current?.click()}>
                <Upload size={19} strokeWidth={2.4}/>{busy ? 'Reading file…' : 'Choose ratings CSV'}
              </button>
              <button disabled={busy} className="action secondary" onClick={onDemo}>
                <Play size={16} fill="currentColor"/>Try demo
              </button>
            </div>
            {error && <p role="alert" className="notice">{error}</p>}
            <p className="privacy"><LockKeyhole size={15}/>Your file stays on this device. No sign-up.</p>
            {postersAvailable && <p className="poster-privacy">Featured IMDb title IDs are sent to TMDB to load posters.</p>}
          </div>
          {sample && <button className="poster-stack" aria-label="Play the sample recap" onClick={onDemo} disabled={busy}>
            <span className="back-print" aria-hidden="true"/>
            <span className="film-strip" aria-hidden="true"/>
            <Poster data={sample}/>
          </button>}
        </section>
        <section id="guide" aria-labelledby="guide-heading">
          <h2 id="guide-heading">How it works</h2>
          <ol className="steps">
            <li>
              <h3>Export your ratings</h3>
              <p>On <a href="https://www.imdb.com/" target="_blank" rel="noreferrer">IMDb <ArrowUpRight/></a>, open your profile menu, choose <b>Your Ratings</b> and click <b>Export</b> at the top right.</p>
            </li>
            <li>
              <h3>Choose a year</h3>
              <p>Download the CSV from <a href="https://www.imdb.com/exports/" target="_blank" rel="noreferrer">Exports <ArrowUpRight/></a> and drop it here. Switch between years in the same file.</p>
            </li>
            <li>
              <h3>Share your recap</h3>
              <p>Compare years, share a slide or design a printable poster with your name in the credits.</p>
            </li>
          </ol>
        </section>
      </main>
      <footer className="page-width credits">
        <p>Made by <a href="https://eamag.me/">eamag</a>. An independent fan project, unaffiliated with IMDb.</p>
        <a href="https://eamag.me/2025/recaps-list">More year-end recaps <ArrowUpRight size={15}/></a>
        <a className="sponsor" href="https://github.com/sponsors/eamag" target="_blank" rel="noopener noreferrer">
          <Heart size={15} fill="currentColor" aria-hidden="true"/>Sponsor on GitHub
        </a>
        {postersAvailable && <div className="tmdb-credit">
          <a href="https://www.themoviedb.org/" target="_blank" rel="noopener noreferrer">
            <img src="./tmdb.svg" width="45" height="33" alt="TMDB"/>
          </a>
          <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        </div>}
      </footer>
    </div>
  )
}
