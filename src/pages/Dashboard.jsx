import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import PageLoader from '../components/PageLoader.jsx'
import PriorityBadge from '../components/PriorityBadge.jsx'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { STATUSES } from '../constants.js'
import { useData } from '../context/DataContext.jsx'
import {
  byDueDate,
  byRecentlyUpdated,
  daysUntil,
  formatDate,
  formatDateTime,
  todayISO,
} from '../utils/format.js'

function dueLabel(dueDate) {
  const days = daysUntil(dueDate)
  if (days === null) return ''
  if (days === 0) return 'Due today'
  if (days === 1) return 'Due tomorrow'
  if (days < 0) return `${Math.abs(days)} day(s) late`
  return `In ${days} days`
}

export default function Dashboard() {
  const { courses, tasks, loading, error } = useData()

  if (loading) return <PageLoader />
  if (error) {
    return (
      <EmptyState
        title="Data unavailable"
        message="The API did not answer. Start it with npm run api, then press Try again."
      />
    )
  }

  const countByStatus = STATUSES.reduce((totals, status) => {
    totals[status] = tasks.filter((task) => task.status === status).length
    return totals
  }, {})

  const today = todayISO()
  const overdueCount = tasks.filter(
    (task) => task.status !== 'Completed' && task.dueDate && task.dueDate < today,
  ).length

  const upcoming = tasks
    .filter((task) => task.status !== 'Completed' && task.dueDate && task.dueDate >= today)
    .sort(byDueDate)
    .slice(0, 5)

  const recentlyUpdated = [...tasks].sort(byRecentlyUpdated).slice(0, 5)

  const completedPercent = tasks.length
    ? Math.round((countByStatus.Completed / tasks.length) * 100)
    : 0

  function courseCode(courseId) {
    const course = courses.find((item) => item.id === courseId)
    return course ? course.code : ''
  }

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Dashboard</h1>
          <p className="page__subtitle">Your courses, tasks and deadlines in one place.</p>
        </div>
        <div className="page__actions">
          <Link className="button button--ghost" to="/courses">
            All courses
          </Link>
          <Link className="button" to="/tasks">
            All tasks
          </Link>
        </div>
      </header>

      <section className="stat-grid" aria-label="Overview">
        <StatCard label="Courses" value={courses.length} hint="This semester" to="/courses" />
        <StatCard label="Total tasks" value={tasks.length} hint="All courses" to="/tasks" />
        <StatCard
          label="To Do"
          value={countByStatus['To Do']}
          hint="Not started"
          tone="todo"
          to="/tasks?status=To%20Do"
        />
        <StatCard
          label="In Progress"
          value={countByStatus['In Progress']}
          hint="Being worked on"
          tone="progress"
          to="/tasks?status=In%20Progress"
        />
        <StatCard
          label="Completed"
          value={countByStatus.Completed}
          hint={`${completedPercent}% of all tasks`}
          tone="done"
          to="/tasks?status=Completed"
        />
        <StatCard label="Overdue" value={overdueCount} hint="Past the due date" tone="late" to="/tasks" />
      </section>

      <section className="progress-block" aria-label="Completion progress">
        <div className="progress-block__head">
          <span>Completion progress</span>
          <strong>{completedPercent}%</strong>
        </div>
        <div className="progress">
          <div className="progress__bar" style={{ width: `${completedPercent}%` }} />
        </div>
      </section>

      {courses.length === 0 && tasks.length === 0 && (
        <EmptyState
          title="Your dashboard is empty"
          message="Add your first course, then add tasks to it. The numbers above fill in by themselves."
          action={
            <Link className="button" to="/courses">
              Add a course
            </Link>
          }
        />
      )}

      <div className="two-columns">
        <section className="panel">
          <header className="panel__header">
            <h2 className="panel__title">Upcoming deadlines</h2>
            <Link className="link" to="/tasks?sort=dueDate">
              View all
            </Link>
          </header>

          {upcoming.length === 0 ? (
            <p className="panel__empty">Nothing due soon. Add a task with a due date to see it here.</p>
          ) : (
            <ul className="list">
              {upcoming.map((task) => (
                <li key={task.id} className="list__item">
                  <div className="list__main">
                    <Link className="list__title" to={`/tasks/${task.id}`}>
                      {task.title}
                    </Link>
                    <span className="list__meta">
                      {courseCode(task.courseId)} - {formatDate(task.dueDate)} - {dueLabel(task.dueDate)}
                    </span>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <header className="panel__header">
            <h2 className="panel__title">Recently updated tasks</h2>
            <Link className="link" to="/tasks?sort=updated">
              View all
            </Link>
          </header>

          {recentlyUpdated.length === 0 ? (
            <p className="panel__empty">No tasks yet. Create one from the Tasks page.</p>
          ) : (
            <ul className="list">
              {recentlyUpdated.map((task) => (
                <li key={task.id} className="list__item">
                  <div className="list__main">
                    <Link className="list__title" to={`/tasks/${task.id}`}>
                      {task.title}
                    </Link>
                    <span className="list__meta">Updated {formatDateTime(task.updatedAt)}</span>
                  </div>
                  <StatusBadge status={task.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="panel">
        <header className="panel__header">
          <h2 className="panel__title">Go to</h2>
        </header>
        <div className="quick-links">
          <Link className="quick-link" to="/courses">
            <strong>Courses</strong>
            <span>Add, edit and open a course</span>
          </Link>
          <Link className="quick-link" to="/tasks">
            <strong>Tasks</strong>
            <span>Search, filter, sort and update status</span>
          </Link>
          <Link className="quick-link" to="/profile">
            <strong>Profile and settings</strong>
            <span>Edit your details and the theme</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
