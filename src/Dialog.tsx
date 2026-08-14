import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

type Props = {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: ReactNode
  toolbar?: ReactNode
  children: ReactNode
}

export const Dialog = ({ open, onClose, title, subtitle, toolbar, children }: Props) => {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="dialog"
      onClose={onClose}
      onClick={event => {
        if (event.target === ref.current) onClose()
      }}
    >
      <div className="dialog-inner">
        <header className="dialog-header">
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="dialog-subtitle">{subtitle}</p>}
          </div>
          <button type="button" className="text-btn" onClick={onClose}>
            Close
          </button>
        </header>
        {toolbar && <div className="dialog-toolbar">{toolbar}</div>}
        <div className="dialog-body">{children}</div>
      </div>
    </dialog>
  )
}
