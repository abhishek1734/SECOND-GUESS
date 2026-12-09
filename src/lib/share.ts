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

  ctx.fillStyle = '#101119'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const glow = ctx.createRadialGradient(142, 30, 0, 142, 30, 755)
  glow.addColorStop(0, category.accent + '35')
  glow.addColorStop(1, category.accent + '00')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = category.accent
  ctx.fillRect(0, 0, canvas.width, 9)

  const draw = (text: string, x: number, y: number, font: string, color: string, width: number) => {
    ctx.fillStyle = color
    ctx.font = font
    ctx.fillText(text, x, y, width)
  }
  const text = '#f7f7f4'
  const muted = '#c9c8d2'
  ctx.strokeStyle = '#3a3b4c'
  ctx.beginPath()
  ctx.moveTo(68, 142)
  ctx.lineTo(1132, 142)
  ctx.moveTo(820, 193)
  ctx.lineTo(820, 472)
  ctx.moveTo(68, 526)
  ctx.lineTo(1132, 526)
  ctx.stroke()

  draw('SECOND GUESS', 68, 101, `700 40px ${display}`, text, 440)
  ctx.textAlign = 'right'
  draw(category.name.toUpperCase(), 1132, 101, '700 24px monospace', category.accent, 550)
  ctx.textAlign = 'left'

  draw('Final score', 68, 236, `650 28px ${label}`, muted, 300)
  draw(format(run.score), 60, 427, `700 180px ${display}`, category.accent, 715)
  draw('Correct', 863, 230, `650 25px ${label}`, muted, 269)
  draw(format(run.correct), 860, 298, `700 63px ${display}`, text, 272)
  draw('Best streak', 863, 386, `650 25px ${label}`, muted, 269)
  draw(format(run.longest), 860, 454, `700 63px ${display}`, text, 272)

  const address = gameUrl()
  const target = beatenChallenge(run)
  if (target !== undefined) {
    draw(`You beat your friend’s score of ${format(target)}!`, 68, 565, `700 26px ${label}`, category.accent, 1064)
  }
  draw(address.host + address.pathname.replace(/\/$/, ''), 68, target === undefined ? 578 : 601, `650 23px ${label}`, muted, 1064)
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
}
