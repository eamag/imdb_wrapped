import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Download, Printer, RotateCcw } from 'lucide-react'
import { editions, paintPrint } from '../prints'
import { downloadSlide } from '../share'
import type { IMDBRating, WrappedData } from '../types'

export function Studio({ data, rows, active }: {data: WrappedData; rows: IMDBRating[]; active: boolean}) {
  const [edition, setEdition] = useState(editions[0])
  const [credit, setCredit] = useState('')
  const [stats, setStats] = useState(true)
  const initial = data.topRatedMovies.slice(0, 3).map(r => r.const)
  const [selected, setSelected] = useState(initial)
  const lineup = useMemo(() => selected.map(id => rows.find(m => m.const === id)!), [rows, selected])
  const [status, setStatus] = useState<'ready' | 'error' | 'loading'>('loading')
  const canvas = useRef<HTMLCanvasElement>(null)
  const options = useMemo(() => [...rows].sort((a,b) => a.Title.localeCompare(b.Title)), [rows])

  useEffect(() => {
    if (!active) return
    const art = new Image()
    let cancelled = false
    art.src = edition.src
    const timer = setTimeout(async () => {
      try {
        await Promise.all([art.decode(), document.fonts.load('45px Anton'), document.fonts.load('800 17px "DM Sans"')])
        if (cancelled || !canvas.current) return
        paintPrint(canvas.current, art, edition, data, credit, lineup, stats)
        setStatus('ready')
      } catch {
        if (!cancelled) setStatus('error')
      }
    }, 90)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [active, edition, credit, lineup, stats, data])

  function download() {
    canvas.current?.toBlob(blob => {
      if (blob) downloadSlide(blob, 'my-' + data.year + '-' + edition.title.toLowerCase().replaceAll(' ', '-') + '.png')
      else setStatus('error')
    })
  }

  return (
    <section className="wide studio" hidden={!active}>
      <div className="studio-controls">
        <h1>Poster studio<span>.</span></h1>
        <p>Pick the artwork and choose which titles get top billing.</p>
        <fieldset>
          <legend>Artwork</legend>
          <div className="editions">
            {editions.map(option =>
              <button key={option.title} aria-pressed={option === edition} onClick={() => {
                if (option !== edition) { setStatus('loading'); setEdition(option) }
              }}>
                <img src={option.src} alt=""/>{option.title}
                {option === edition && <Check size={16}/>}
              </button>
            )}
          </div>
        </fieldset>
        <label className="studio-field"><span className="field-title">Opening credit</span>
          <input placeholder="Your name (optional)" maxLength={28} value={credit}
            onChange={e => { setStatus('loading'); setCredit(e.target.value) }}/>
        </label>
        <fieldset>
          <legend>Your selection</legend>
          {lineup.map((item, i) => (
            <label className="lineup" key={i}>
              <span>0{i+1}</span>
              <select aria-label={'Favorite ' + (i+1)} value={item.const} onChange={e => {
                const other = e.target.value
                setStatus('loading')
                setSelected(selected.map(id => id === item.const ? other : id === other ? item.const : id))
              }}>
                {options.map(m => <option key={m.const} value={m.const}>{m.Title}{m.Year ? ' (' + m.Year + ')' : ''}</option>)}
              </select>
            </label>
          ))}
        </fieldset>
        <label className="stats-choice"><input type="checkbox" checked={stats}
          onChange={e => { setStatus('loading'); setStats(e.target.checked) }}/>Include my rating statistics</label>
        <button className="reset-print" onClick={() => {
          setStatus('loading'); setCredit(''); setStats(true); setEdition(editions[0]); setSelected(initial)
        }}><RotateCcw size={15}/>Reset poster</button>
      </div>
      <div className="studio-sheet">
        <canvas ref={canvas} aria-label={data.year + ' poster featuring ' + lineup.map(m => m.Title).join(', ')}/>
        <div className="print-actions">
          <button className="action primary" onClick={download} disabled={status !== 'ready'}><Download size={18}/>Save poster</button>
          <button className="action secondary" onClick={() => window.print()} disabled={status !== 'ready'}><Printer size={18}/>Print / PDF</button>
        </div>
        {status === 'error' ? <p role="alert">Could not render. Try another print.</p> : <p>2480 × 3508 PNG · A4 at 300 ppi</p>}
      </div>
    </section>
  )
}
