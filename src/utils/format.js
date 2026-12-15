import { PRIORITY_RANK } from '../constants.js'

export function formatDate(value) {
  if (!value) return 'No date'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return 'No date'
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatDateTime(value) {
  if (!value) return 'Unknown'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown'
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function todayISO() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60 * 1000)
  return local.toISOString().slice(0, 10)
}

export function daysUntil(value) {
  if (!value) return null
  const due = new Date(`${value}T00:00:00`)
  const today = new Date(`${todayISO()}T00:00:00`)
  return Math.round((due - today) / (1000 * 60 * 60 * 24))
}

export function isOverdue(task) {
  if (!task.dueDate || task.status === 'Completed') return false
  const days = daysUntil(task.dueDate)
  return days !== null && days < 0
}

export function byDueDate(a, b) {
  if (!a.dueDate) return 1
  if (!b.dueDate) return -1
  return a.dueDate.localeCompare(b.dueDate)
}

export function byPriority(a, b) {
  const diff = (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0)
  return diff !== 0 ? diff : byDueDate(a, b)
}

export function byRecentlyUpdated(a, b) {
  return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
}
