import sunset from './art/sunset.svg'
import coast from './art/coast.svg'
import midnight from './art/midnight.svg'
import type { IMDBRating, WrappedData } from './types'

export const editions = [
  { title: 'Sundown', src: sunset, light: '#fff0c9', paper: '#f6e7c7', ink: '#142327', spot: '#ab331d' },
  { title: 'Riviera', src: coast, light: '#123943', paper: '#fff1cf', ink: '#083e4a', spot: '#b9381c' },
  { title: 'After hours', src: midnight, light: '#ffebe1', paper: '#202042', ink: '#fff1e9', spot: '#ff9aa6' },
]

// A4 at 300 pixels per inch. Draw the full-size master only once, including
// the lettering, so phone and desktop exports are the same resolution.
export function paintPrint(canvas: HTMLCanvasElement, art: HTMLImageElement, edition: typeof editions[number],
  data: WrappedData, credit: string, lineup: IMDBRating[], showStats: boolean) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  canvas.width = 2480
  canvas.height = 3508
  const height = 3508 * 600 / 2480
  ctx.scale(2480 / 600, 2480 / 600)
  ctx.fillStyle = edition.paper
  ctx.fillRect(0, 0, 600, height)
  ctx.drawImage(art, 18, 18, 564, 639.2)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  function line(text: string, y: number, font: string, color: string, spacing = 0, width = 516) {
    if (!ctx) return
    ctx.font = font
    ctx.letterSpacing = spacing + 'px'
    ctx.fillStyle = color
    ctx.fillText(text, 300, y, width)
  }

  const top = credit.trim() ? credit.trim().toUpperCase() + ' PRESENTS' : 'A YEAR ON SCREEN'
  line(top, 58, '800 17px "DM Sans"', edition.light, 3, 475)
  line(String(data.year), 180, '157px Anton', edition.light, -2)
  if (showStats) {
    const minutes = data.totalRuntime
    const runtime = minutes > 0 ? '    /    ' + Math.floor(minutes/60) + 'H ' + minutes%60 + 'M RUNTIME' : ''
    line(data.totalTitles + (data.totalTitles === 1 ? ' TITLE' : ' TITLES') + runtime + '    /    ' +
      data.averageRating.toFixed(1) + ' AVG', 688, '800 15px "DM Sans"', edition.spot, 1.3)
  } else {
    line('OFFICIAL SELECTION', 688, '800 15px "DM Sans"', edition.spot, 4)
  }
  ctx.fillStyle = edition.ink
  ctx.fillRect(38, 711, 524, 1)
  const title = lineup[0]?.Title ?? ''
  // Shrink long names while keeping the film at the top of the bill legible.
  const size = Math.min(45, 950 / Math.max(1, title.length))
  line(title.toUpperCase(), lineup.length > 1 ? 749 : 770, Math.max(27, size) + 'px Anton', edition.ink)
  const supporting = lineup.slice(1).map(movie => movie.Title)
  if (supporting.join('   ✦   ').length > 52 && supporting.length === 2) {
    supporting.forEach((name, i) => line(name, 791 + i * 24, '700 19px "DM Sans"', edition.ink))
  } else if (supporting.length) {
    line(supporting.join('   ✦   '), 802, '700 22px "DM Sans"', edition.ink)
  }
}
