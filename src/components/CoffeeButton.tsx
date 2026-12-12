import { useEffect, useId, useRef, useState } from 'react'

const coffeeUrl = 'https://buymeacoffee.com/abhishekumar'

export function CoffeeButton({ reduced }: { reduced: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const qrId = useId()

  useEffect(() => {
    if (!expanded) return
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setExpanded(false)
    }
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.stopPropagation()
      setExpanded(false)
    }
    document.addEventListener('pointerdown', dismissOutside)
    document.addEventListener('keydown', dismissOnEscape, true)
    return () => {
      document.removeEventListener('pointerdown', dismissOutside)
      document.removeEventListener('keydown', dismissOnEscape, true)
    }
  }, [expanded])

  return <div className="coffee-slot" ref={root}
    onPointerEnter={event => { if (event.pointerType === 'mouse') setExpanded(true) }}
    onPointerLeave={event => {
      if (event.pointerType === 'mouse' && !root.current?.querySelector(':focus-visible')) setExpanded(false)
    }}
    onBlur={() => setExpanded(false)}>
    <div className="coffee-card" data-expanded={expanded} data-reduced={reduced}>
      <a className="coffee-link" href={coffeeUrl} target="_blank" rel="noopener noreferrer"
        aria-label="Buy me a coffee" aria-expanded={expanded} aria-controls={qrId}
        onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setExpanded(true) }}
        onClick={event => {
          const pointer = (event.nativeEvent as PointerEvent).pointerType
          const touch = pointer === 'touch' || pointer === 'pen' ||
            (!pointer && event.detail > 0 && window.matchMedia('(hover: none)').matches)
          if (!expanded && touch) {
            event.preventDefault()
            setExpanded(true)
          }
        }}>
        <span className="coffee-emoji" aria-hidden="true">☕</span><span className="coffee-label">Buy me a coffee</span>
      </a>
      <div id={qrId} className="coffee-qr" aria-hidden={!expanded}>
        <div className="coffee-qr-clip">
          <div className="coffee-qr-content">
            <span className="coffee-divider">or</span>
            <img src="./coffee-qr.png" width={152} height={152} alt="QR code for Buy me a coffee" />
            <p>Scan to support.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
}
