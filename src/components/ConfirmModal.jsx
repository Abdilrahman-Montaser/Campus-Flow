import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

/**
 * Reusable confirmation modal for destructive actions (bonus requirement A).
 * It is drawn with createPortal into document.body.
 * The Cancel button receives focus when the modal opens through useRef
 * (bonus requirement B), so pressing Enter by accident does not delete anything.
 */
export default function ConfirmModal({
  open,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  busy = false,
  onConfirm,
  onCancel,
}) {
  const cancelButtonRef = useRef(null)

  useEffect(() => {
    if (open) cancelButtonRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !busy) onCancel()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, busy, onCancel])

  if (!open) return null

  return createPortal(
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel()
      }}
    >
      <div className="modal modal--confirm" role="alertdialog" aria-modal="true" aria-label={title}>
        <header className="modal__header">
          <h2 className="modal__title">{title}</h2>
        </header>
        <div className="modal__body">
          <p className="modal__message">{message}</p>
        </div>
        <footer className="modal__footer">
          <button
            type="button"
            className="button button--ghost"
            onClick={onCancel}
            ref={cancelButtonRef}
            disabled={busy}
          >
            {cancelLabel}
          </button>
          <button type="button" className="button button--danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Deleting...' : confirmLabel}
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  )
}
