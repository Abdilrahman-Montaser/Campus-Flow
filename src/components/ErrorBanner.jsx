/** Error state with a retry button, shown when a request fails. */
export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner" role="alert">
      <div>
        <strong>Could not load data.</strong>
        <p>{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="button button--small" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}
