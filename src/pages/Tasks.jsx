import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ConfirmModal from '../components/ConfirmModal.jsx'
import EmptyState from '../components/EmptyState.jsx'
import FiltersBar from '../components/FiltersBar.jsx'
import Modal from '../components/Modal.jsx'
import PageLoader from '../components/PageLoader.jsx'
import TaskForm from '../components/TaskForm.jsx'
import TaskTable from '../components/TaskTable.jsx'
import { useData } from '../context/DataContext.jsx'
import { byDueDate, byPriority, byRecentlyUpdated } from '../utils/format.js'

const EMPTY_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  courseId: 'All',
  sort: 'dueDate',
}

/**
 * Task list with search, filters and sorting.
 * The filters are combined: a search text, a status, a priority and a course
 * can all be active at the same time.
 */
export default function Tasks() {
  const { tasks, courses, loading, error, addTask, editTask, changeTaskStatus, removeTask } = useData()
  const [searchParams] = useSearchParams()

  // A dashboard card can open this page with a filter already applied, e.g. /tasks?status=To%20Do
  const [filters, setFilters] = useState(() => ({
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || 'All',
    priority: searchParams.get('priority') || 'All',
    courseId: searchParams.get('courseId') || 'All',
    sort: searchParams.get('sort') || 'dueDate',
  }))

  const [formState, setFormState] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const visibleTasks = useMemo(() => {
    const search = filters.search.trim().toLowerCase()

    const filtered = tasks.filter((task) => {
      const matchesSearch = search === '' || task.title.toLowerCase().includes(search)
      const matchesStatus = filters.status === 'All' || task.status === filters.status
      const matchesPriority = filters.priority === 'All' || task.priority === filters.priority
      const matchesCourse =
        filters.courseId === 'All' || String(task.courseId) === String(filters.courseId)
      return matchesSearch && matchesStatus && matchesPriority && matchesCourse
    })

    if (filters.sort === 'priority') return filtered.sort(byPriority)
    if (filters.sort === 'updated') return filtered.sort(byRecentlyUpdated)
    return filtered.sort(byDueDate)
  }, [tasks, filters])

  if (loading) return <PageLoader />
  if (error) {
    return (
      <EmptyState
        title="Data unavailable"
        message="The API did not answer. Start it with npm run api, then press Try again."
      />
    )
  }

  async function handleSubmit(values) {
    const saved =
      formState?.mode === 'edit'
        ? await editTask(formState.task.id, values)
        : await addTask(values)
    if (saved) setFormState(null)
    return saved
  }

  async function handleDelete() {
    setDeleting(true)
    const removed = await removeTask(deleteTarget.id)
    setDeleting(false)
    if (removed) setDeleteTarget(null)
  }

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Tasks</h1>
          <p className="page__subtitle">
            {tasks.length} task(s) across {courses.length} course(s).
          </p>
        </div>
        <div className="page__actions">
          {courses.length === 0 ? (
            <Link className="button button--ghost" to="/courses">
              Add a course first
            </Link>
          ) : (
            <button type="button" className="button" onClick={() => setFormState({ mode: 'create' })}>
              Add task
            </button>
          )}
        </div>
      </header>

      {tasks.length > 0 && (
        <FiltersBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(EMPTY_FILTERS)}
          courses={courses}
          shownCount={visibleTasks.length}
          totalCount={tasks.length}
        />
      )}

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          message="Add your first task and it shows up here, on the dashboard and inside its course."
          action={
            courses.length > 0 ? (
              <button type="button" className="button" onClick={() => setFormState({ mode: 'create' })}>
                Add task
              </button>
            ) : (
              <Link className="button" to="/courses">
                Add a course first
              </Link>
            )
          }
        />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          title="No tasks match these filters"
          message="Try a different search word, or clear the filters to see every task again."
          action={
            <button type="button" className="button" onClick={() => setFilters(EMPTY_FILTERS)}>
              Clear filters
            </button>
          }
        />
      ) : (
        <TaskTable
          tasks={visibleTasks}
          courses={courses}
          onStatusChange={changeTaskStatus}
          onEdit={(task) => setFormState({ mode: 'edit', task })}
          onDelete={setDeleteTarget}
        />
      )}

      {formState && (
        <Modal
          title={formState.mode === 'edit' ? 'Edit task' : 'Add task'}
          onClose={() => setFormState(null)}
        >
          <TaskForm
            initialValues={formState.task}
            courses={courses}
            onSubmit={handleSubmit}
            onCancel={() => setFormState(null)}
            submitLabel={formState.mode === 'edit' ? 'Save changes' : 'Add task'}
          />
        </Modal>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete task?"
        message={deleteTarget ? `"${deleteTarget.title}" will be removed. This cannot be undone.` : ''}
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
