const CLASS_BY_STATUS = {
  'To Do': 'badge--todo',
  'In Progress': 'badge--progress',
  Completed: 'badge--done',
}

export default function StatusBadge({ status }) {
  return <span className={`badge ${CLASS_BY_STATUS[status] || ''}`}>{status}</span>
}
