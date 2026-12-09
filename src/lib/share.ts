import type { Category, CategoryId } from '../data/categories'
import { beatenChallenge, type Run } from '../store/game'
import { format } from './motion'

export function gameUrl() {
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  return url
}

export function categoryUrl(category: CategoryId) {
  const url = gameUrl()
  url.searchParams.set('category', category)
  return url
}

export function challengeUrl(run: Run) {
  const url = categoryUrl(run.category)
  url.searchParams.set('beat', String(run.score))
  return url.href
}

export async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return } catch { /* Try the selection fallback. */ }
  }
  const field = document.createElement('textarea')
  field.value = text
  field.className = 'clipboard-field'
  const focused = document.activeElement
  const container = document.querySelector('[role="dialog"]') ?? document.body
  container.append(field)
  field.select()
  try {
    if (!document.execCommand('copy')) throw new Error('Clipboard unavailable')
  } finally {
    field.remove()
    if (focused instanceof HTMLElement) focused.focus()
  }
}

export async function scoreCard(run: Run, category: Category): Promise<Blob | null> {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 630
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const display = '"Space Grotesk Variable", sans-serif'
  const label = '"Inter Variable", sans-serif'
  await Promise.allSettled([document.fonts.load(`700 32px ${display}`), document.fonts.load(`650 24px ${label}`)])

  const yellow = getComputedStyle(document.documentElement).getPropertyValue('--yellow').trim() || '#f6df33'
  const text = '#f7f7f4'
  const muted = '#c9c8d2'
  ctx.fillStyle = '#151620'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const draw = (text: string, x: number, y: number, font: string, color: string, width: number) => {
    ctx.fillStyle = color
    ctx.font = font
    ctx.fillText(text, x, y, width)
  }
  const tile = (x: number, y: number, width: number, height: number, stroke: string, weight: number) => {
    ctx.beginPath()
    ctx.roundRect(x, y, width, height, 23)
    ctx.fillStyle = '#101119'
    ctx.fill()
    ctx.strokeStyle = stroke
    ctx.lineWidth = weight
    ctx.stroke()
  }

  draw('SECOND GUESS', 68, 87, `700 40px ${display}`, text, 440)
  ctx.textAlign = 'right'
  draw(category.name.toUpperCase(), 1132, 87, '700 24px monospace', category.accent, 550)
  ctx.textAlign = 'left'

  tile(68, 120, 1064, 209, yellow, 4)
  draw('Final score', 102, 173, `650 28px ${label}`, muted, 300)
  draw(format(run.score), 96, 295, `700 128px ${display}`, yellow, 974)

  const stats = [{ name: 'Correct', value: run.correct }, { name: 'Best streak', value: run.longest }]
  stats.forEach(({ name, value }, index) => {
    const x = 68 + index * 540
    tile(x, 349, 524, 122, '#3a3b4c', 2)
    draw(format(value), x + 31, 413, `700 49px ${display}`, text, 462)
    draw(name, x + 32, 447, `650 23px ${label}`, muted, 462)
  })

  const address = gameUrl()
  const target = beatenChallenge(run)
  if (target !== undefined) {
    draw(`You beat your friend’s score of ${format(target)}!`, 68, 530, `700 26px ${label}`, category.accent, 1064)
  }
  draw(address.host + address.pathname.replace(/\/$/, ''), 68, target === undefined ? 552 : 576, `650 23px ${label}`, muted, 1064)
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
}
