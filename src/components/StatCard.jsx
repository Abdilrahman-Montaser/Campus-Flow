import { Link } from 'react-router-dom'

export default function StatCard({ label, value, hint, to, tone = 'default' }) {
  const content = (
    <>
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value">{value}</span>
      {hint && <span className="stat-card__hint">{hint}</span>}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={`stat-card stat-card--${tone} stat-card--link`}>
        {content}
      </Link>
    )
  }

  return <div className={`stat-card stat-card--${tone}`}>{content}</div>
}
