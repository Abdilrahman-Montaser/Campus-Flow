/**
 * The list of toasts drawn on top of the page.
 * Success toasts are green, error toasts are red.
 */
export default function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.type}`}>
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast__close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss message"
          >
            x
          </button>
        </div>
      ))}
    </div>
  )
}
