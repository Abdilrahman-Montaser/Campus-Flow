/** Loading state shown while the first API request is running. */
export default function PageLoader({ label = 'Loading your data...' }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="loader__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}
