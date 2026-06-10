import { createContext, useContext, useEffect, cloneElement, isValidElement } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const DialogContext = createContext(null)

export function Dialog({ open, onOpenChange, children }) {
  return (
    <DialogContext.Provider value={{ open: !!open, onOpenChange }}>
      {children}
    </DialogContext.Provider>
  )
}

export function DialogTrigger({ children, asChild, ...props }) {
  const { onOpenChange } = useContext(DialogContext)
  const open = () => onOpenChange && onOpenChange(true)

  if (asChild && isValidElement(children)) {
    return cloneElement(children, { onClick: open })
  }
  return (
    <button type="button" onClick={open} {...props}>
      {children}
    </button>
  )
}

export function DialogClose({ children, asChild, ...props }) {
  const { onOpenChange } = useContext(DialogContext)
  const close = () => onOpenChange && onOpenChange(false)

  if (asChild && isValidElement(children)) {
    return cloneElement(children, { onClick: close })
  }
  return (
    <button type="button" onClick={close} {...props}>
      {children}
    </button>
  )
}

// DialogPortal est un no-op dans cette implémentation
export function DialogPortal({ children }) {
  return <>{children}</>
}

export function DialogOverlay() {
  return null // géré dans DialogContent
}

export function DialogContent({ children, className, style, ...props }) {
  const { open, onOpenChange } = useContext(DialogContext)

  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (e.key === 'Escape') onOpenChange && onOpenChange(false) }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open, onOpenChange])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return createPortal(
    <>
      {/* Overlay sombre */}
      <div
        onClick={() => onOpenChange && onOpenChange(false)}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1040,
          background: 'rgba(0,0,0,0.65)',
          backdropFilter: 'blur(4px)',
        }}
      />
      {/* Contenu du modal */}
      <div
        className={className}
        style={{
          position: 'fixed',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 1050,
          width: '100%',
          maxWidth: '520px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
          ...style,
        }}
        {...props}
      >
        {children}
        {/* Bouton fermer */}
        <button
          type="button"
          onClick={() => onOpenChange && onOpenChange(false)}
          style={{
            position: 'absolute',
            right: '16px',
            top: '16px',
            background: 'var(--card-elevated)',
            border: 'none',
            borderRadius: '8px',
            padding: '6px',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            lineHeight: 1,
            display: 'inline-flex',
            alignItems: 'center',
          }}
        >
          <X size={16} />
        </button>
      </div>
    </>,
    document.body
  )
}

export function DialogHeader({ children, className, ...props }) {
  return (
    <div style={{ marginBottom: '20px' }} className={className} {...props}>
      {children}
    </div>
  )
}

export function DialogTitle({ children, className, ...props }) {
  return (
    <h5
      className={className}
      style={{ color: 'var(--text-primary)', fontSize: '18px', fontWeight: 600, margin: 0 }}
      {...props}
    >
      {children}
    </h5>
  )
}

export function DialogDescription({ children, className, ...props }) {
  return (
    <p
      className={['caption', className].filter(Boolean).join(' ')}
      style={{ marginTop: '4px' }}
      {...props}
    >
      {children}
    </p>
  )
}

export function DialogFooter({ children, className, ...props }) {
  return (
    <div
      className={className}
      style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}
      {...props}
    >
      {children}
    </div>
  )
}
