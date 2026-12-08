import type { Category } from '../data/categories'
import type { Run } from '../store/game'
import { format } from './motion'

export function gameUrl() {
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  return url
}

export function challengeUrl(run: Run) {
  const url = gameUrl()
  url.searchParams.set('category', run.category)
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
  ctx.fillStyle = '#101A0D'
  ctx.fillRect(0, 0, 1200, 630)
  ctx.strokeStyle = '#244619'
  for (let x = 0; x < 1200; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 630); ctx.stroke() }
  for (let y = 0; y < 630; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1200, y); ctx.stroke() }
  const draw = (text: string, x: number, y: number, font: string, color: string) => {
    ctx.fillStyle = color
    ctx.font = font
    ctx.fillText(text, x, y, 1050)
  }
  draw('SECOND GUESS.', 72, 125, 'bold 66px sans-serif', '#F4F2E9')
  draw(category.name.toUpperCase(), 75, 186, 'bold 24px monospace', category.accent)
  draw(format(run.score), 64, 348, 'bold 164px sans-serif', category.accent)
  draw(`BEST STREAK  ${run.longest}`, 76, 422, 'bold 32px monospace', '#F4F2E9')
  draw(`I survived ${run.correct} ${run.correct === 1 ? 'question' : 'questions'}. Can you beat me?`, 76, 480, '30px sans-serif', '#CFD8C2')
  draw(gameUrl().href, 76, 555, '21px monospace', '#F4F2E9')
  ctx.strokeStyle = category.accent
  ctx.lineWidth = 3
  for (const radius of [38, 65, 100, 140]) {
    ctx.beginPath()
    ctx.arc(982, 300, radius, 0, 2 * Math.PI)
    ctx.stroke()
  }
  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
}
