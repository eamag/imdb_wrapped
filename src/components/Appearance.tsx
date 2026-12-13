import { useLayoutEffect, useState } from 'react'
import { ChevronDown, Monitor, Moon, Sun } from 'lucide-react'

const choices = { Auto: Monitor, Light: Sun, Dark: Moon }
type Choice = keyof typeof choices

function readChoice(): Choice {
  if (typeof window === 'undefined') return 'Auto'
  try {
    const saved = localStorage.getItem('appearance')
    if (saved === 'Light' || saved === 'Dark') return saved
  } catch { /* Private browsing may block storage. */ }
  return 'Auto'
}

export function Appearance() {
  const [choice, setChoice] = useState(readChoice)
  const Icon = choices[choice]
  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = choice === 'Auto' ? media.matches : choice === 'Dark'
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#212429' : '#faf6ed')
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [choice])

  return (
    <label className="appearance" title="Color theme">
      <Icon size={17}/><span>{choice}</span><ChevronDown size={14}/>
      <select aria-label="Color theme" value={choice} onChange={event => {
        const value = event.target.value as Choice
        setChoice(value)
        try { localStorage.setItem('appearance', value) } catch { /* Continue in memory. */ }
      }}>
        {Object.keys(choices).map(option => <option key={option}>{option}</option>)}
      </select>
    </label>
  )
}
