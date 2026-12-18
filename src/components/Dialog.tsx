import * as Radix from '@radix-ui/react-dialog'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { enter } from '../lib/motion'

export function Dialog({ title, description, children, close, className }: { title: string; description?: string; children: ReactNode; close: () => void; className?: string }) {
  const opener = useRef(document.activeElement)
  return <Radix.Root open onOpenChange={open => { if (!open) close() }}>
    <Radix.Portal>
      <Radix.Overlay asChild><motion.div className={className === 'player-details-dialog' ? 'dialog-shade player-details-shade' : 'dialog-shade'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} /></Radix.Overlay>
      <Radix.Content asChild onEscapeKeyDown={event => event.stopPropagation()}
        onCloseAutoFocus={event => {
          if (!(opener.current instanceof HTMLElement) || !opener.current.isConnected) return
          event.preventDefault()
          opener.current.focus()
        }}>
        <motion.section className={className ? `dialog-panel ${className}` : 'dialog-panel'} initial={{ opacity: 0, scale: .97, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: .22, ease: enter }}>
          <div className="dialog-heading"><Radix.Title>{title}</Radix.Title><Radix.Close className="icon-button" aria-label="Close"><X size={19} /></Radix.Close></div>
          <Radix.Description className={description ? 'muted dialog-description' : 'sr-only'}>{description ?? title}</Radix.Description>
          {children}
        </motion.section>
      </Radix.Content>
    </Radix.Portal>
  </Radix.Root>
}
