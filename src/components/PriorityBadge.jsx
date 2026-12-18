const CLASS_BY_PRIORITY = {
  Low: 'priority--low',
  Medium: 'priority--medium',
  High: 'priority--high',
}

export default function PriorityBadge({ priority }) {
  return (
    <span className={`priority ${CLASS_BY_PRIORITY[priority] || ''}`}>
      <span className="priority__dot" aria-hidden="true" />
      {priority}
    </span>
  )
}
