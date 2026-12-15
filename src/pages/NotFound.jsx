import { Link, useLocation } from 'react-router-dom'

export default function NotFound() {
  const location = useLocation()

  return (
    <div className="page not-found">
      <p className="not-found__code">404</p>
      <h1 className="page__title">Page not found</h1>
      <p className="page__subtitle">
        There is no page at <code>{location.pathname}</code>.
      </p>
      <div className="page__actions">
        <Link className="button" to="/">
          Back to dashboard
        </Link>
        <Link className="button button--ghost" to="/tasks">
          Go to tasks
        </Link>
      </div>
    </div>
  )
}
