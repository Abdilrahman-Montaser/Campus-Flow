import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ConfirmModal from '../components/ConfirmModal.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import PageLoader from '../components/PageLoader.jsx'
import PriorityBadge from '../components/PriorityBadge.jsx'
import TaskForm from '../components/TaskForm.jsx'
import { STATUSES } from '../constants.js'
import { useData } from '../context/DataContext.jsx'
import { formatDate, formatDateTime, isOverdue } from '../utils/format.js'

/** Dynamic route /tasks/:taskId */
export default function TaskDetail() {
  const { taskId } = useParams()
  const navigate = useNavigate()
  const { tasks, courses, loading, error, editTask, changeTaskStatus, removeTask } = useData()
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  if (loading) return <PageLoader />

  const task = tasks.find((item) => item.id === Number(taskId))

  if (!task) {
    return (
      <EmptyState
        title={error ? 'Data unavailable' : 'Task not found'}
        message={
          error
            ? 'The API did not answer. Start it with npm run api, then press Try again.'
            : `There is no task with id ${taskId}. It may have been deleted.`
        }
        action={
          <Link className="button" to="/tasks">
            Back to tasks
          </Link>
        }
      />
    )
  }

  const course = courses.find((item) => item.id === task.courseId)

  async function handleEdit(values) {
    const saved = await editTask(task.id, values)
    if (saved) setEditOpen(false)
    return saved
  }

  async function handleDelete() {
    setBusy(true)
    const removed = await removeTask(task.id)
    setBusy(false)
    if (removed) navigate('/tasks')
  }

  return (
    <div className="page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/tasks">Tasks</Link>
        <span aria-hidden="true">/</span>
        <span>{task.title}</span>
      </nav>

      <header className="page__header">
        <div>
          <h1 className="page__title">{task.title}</h1>
          <p className="page__subtitle">
            {course ? (
              <Link className="link" to={`/courses/${course.id}`}>
                {course.code} - {course.name}
              </Link>
            ) : (
              'No course'
            )}
          </p>
        </div>
        <div className="page__actions">
          <button type="button" className="button button--ghost" onClick={() => setEditOpen(true)}>
            Edit task
          </button>
          <button type="button" className="button button--danger" onClick={() => setDeleteOpen(true)}>
            Delete task
          </button>
        </div>
      </header>

      <section className="panel">
        <header className="panel__header">
          <h2 className="panel__title">Task details</h2>
          <PriorityBadge priority={task.priority} />
        </header>

        <p className="panel__text">{task.description || 'No description for this task.'}</p>

        <dl className="detail-list">
          <div>
            <dt>Course</dt>
            <dd>{course ? `${course.code} - ${course.name}` : 'No course'}</dd>
          </div>
          <div>
            <dt>Due date</dt>
            <dd className={isOverdue(task) ? 'text-danger' : ''}>
              {formatDate(task.dueDate)}
              {isOverdue(task) && ' (overdue)'}
            </dd>
          </div>
          <div>
            <dt>Priority</dt>
            <dd>{task.priority}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{task.status}</dd>
          </div>
          <div>
            <dt>Created</dt>
            <dd>{formatDateTime(task.createdAt)}</dd>
          </div>
          <div>
            <dt>Last updated</dt>
            <dd>{formatDateTime(task.updatedAt)}</dd>
          </div>
        </dl>
      </section>

      <section className="panel">
        <header className="panel__header">
          <h2 className="panel__title">Update status</h2>
        </header>
        <div className="status-switch">
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              className={`status-switch__button ${task.status === status ? 'status-switch__button--active' : ''}`}
              onClick={() => changeTaskStatus(task.id, status)}
              disabled={task.status === status}
            >
              {status}
            </button>
          ))}
        </div>
        <p className="panel__hint">
          Each button sends one PATCH request with the new status, and the page shows the saved
          answer from the API.
        </p>
      </section>

      {editOpen && (
        <Modal title="Edit task" onClose={() => setEditOpen(false)}>
          <TaskForm
            initialValues={task}
            courses={courses}
            onSubmit={handleEdit}
            onCancel={() => setEditOpen(false)}
            submitLabel="Save changes"
          />
        </Modal>
      )}

      <ConfirmModal
        open={deleteOpen}
        title="Delete task?"
        message={`"${task.title}" will be removed. This cannot be undone.`}
        busy={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  )
}
