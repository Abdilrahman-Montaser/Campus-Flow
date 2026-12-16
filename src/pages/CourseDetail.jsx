import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ConfirmModal from '../components/ConfirmModal.jsx'
import CourseForm from '../components/CourseForm.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import PageLoader from '../components/PageLoader.jsx'
import TaskForm from '../components/TaskForm.jsx'
import TaskTable from '../components/TaskTable.jsx'
import { useData } from '../context/DataContext.jsx'
import { formatDateTime } from '../utils/format.js'

/** Dynamic route /courses/:courseId */
export default function CourseDetail() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const { courses, tasks, loading, error, editCourse, removeCourse, addTask, editTask, changeTaskStatus, removeTask } =
    useData()

  const [editOpen, setEditOpen] = useState(false)
  const [taskFormState, setTaskFormState] = useState(null)
  const [courseDeleteOpen, setCourseDeleteOpen] = useState(false)
  const [taskDeleteTarget, setTaskDeleteTarget] = useState(null)
  const [busy, setBusy] = useState(false)

  if (loading) return <PageLoader />

  const course = courses.find((item) => item.id === Number(courseId))

  if (!course) {
    return (
      <EmptyState
        title={error ? 'Data unavailable' : 'Course not found'}
        message={
          error
            ? 'The API did not answer. Start it with npm run api, then press Try again.'
            : `There is no course with id ${courseId}.`
        }
        action={
          <Link className="button" to="/courses">
            Back to courses
          </Link>
        }
      />
    )
  }

  const courseTasks = tasks.filter((task) => task.courseId === course.id)

  async function handleEditCourse(values) {
    const saved = await editCourse(course.id, values)
    if (saved) setEditOpen(false)
    return saved
  }

  async function handleTaskSubmit(values) {
    const saved =
      taskFormState?.mode === 'edit'
        ? await editTask(taskFormState.task.id, values)
        : await addTask(values)
    if (saved) setTaskFormState(null)
    return saved
  }

  async function handleDeleteCourse() {
    setBusy(true)
    const removed = await removeCourse(course.id)
    setBusy(false)
    if (removed) navigate('/courses')
  }

  async function handleDeleteTask() {
    setBusy(true)
    const removed = await removeTask(taskDeleteTarget.id)
    setBusy(false)
    if (removed) setTaskDeleteTarget(null)
  }

  return (
    <div className="page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/courses">Courses</Link>
        <span aria-hidden="true">/</span>
        <span>{course.code}</span>
      </nav>

      <header className="page__header">
        <div>
          <h1 className="page__title">{course.name}</h1>
          <p className="page__subtitle">
            {course.code} - {course.instructor || 'No instructor set'}
          </p>
        </div>
        <div className="page__actions">
          <button type="button" className="button button--ghost" onClick={() => setEditOpen(true)}>
            Edit course
          </button>
          <button
            type="button"
            className="button button--danger"
            onClick={() => setCourseDeleteOpen(true)}
          >
            Delete course
          </button>
        </div>
      </header>

      <section className="panel">
        <header className="panel__header">
          <h2 className="panel__title">About this course</h2>
        </header>
        <p className="panel__text">{course.description || 'No description yet.'}</p>
        <dl className="detail-list">
          <div>
            <dt>Code</dt>
            <dd>{course.code}</dd>
          </div>
          <div>
            <dt>Instructor</dt>
            <dd>{course.instructor || 'Not set'}</dd>
          </div>
          <div>
            <dt>Tasks</dt>
            <dd>{courseTasks.length}</dd>
          </div>
          <div>
            <dt>Last updated</dt>
            <dd>{formatDateTime(course.updatedAt)}</dd>
          </div>
        </dl>
      </section>

      <section className="panel">
        <header className="panel__header">
          <h2 className="panel__title">Tasks in this course ({courseTasks.length})</h2>
          <button
            type="button"
            className="button button--small"
            onClick={() => setTaskFormState({ mode: 'create' })}
          >
            Add task
          </button>
        </header>

        {courseTasks.length === 0 ? (
          <EmptyState
            title="No tasks in this course yet"
            message="Add a task here and it is linked to this course automatically."
            action={
              <button
                type="button"
                className="button"
                onClick={() => setTaskFormState({ mode: 'create' })}
              >
                Add task
              </button>
            }
          />
        ) : (
          <TaskTable
            tasks={courseTasks}
            courses={courses}
            showCourse={false}
            onStatusChange={changeTaskStatus}
            onEdit={(task) => setTaskFormState({ mode: 'edit', task })}
            onDelete={setTaskDeleteTarget}
          />
        )}
      </section>

      {editOpen && (
        <Modal title="Edit course" onClose={() => setEditOpen(false)}>
          <CourseForm
            initialValues={course}
            onSubmit={handleEditCourse}
            onCancel={() => setEditOpen(false)}
            submitLabel="Save changes"
          />
        </Modal>
      )}

      {taskFormState && (
        <Modal
          title={taskFormState.mode === 'edit' ? 'Edit task' : 'Add task to this course'}
          onClose={() => setTaskFormState(null)}
        >
          <TaskForm
            initialValues={
              taskFormState.mode === 'edit' ? taskFormState.task : { courseId: course.id }
            }
            courses={courses}
            onSubmit={handleTaskSubmit}
            onCancel={() => setTaskFormState(null)}
            submitLabel={taskFormState.mode === 'edit' ? 'Save changes' : 'Add task'}
          />
        </Modal>
      )}

      <ConfirmModal
        open={courseDeleteOpen}
        title="Delete course?"
        message={`"${course.name}" will be removed. Its ${courseTasks.length} task(s) will be deleted too. This cannot be undone.`}
        busy={busy}
        onConfirm={handleDeleteCourse}
        onCancel={() => setCourseDeleteOpen(false)}
      />

      <ConfirmModal
        open={Boolean(taskDeleteTarget)}
        title="Delete task?"
        message={taskDeleteTarget ? `"${taskDeleteTarget.title}" will be removed. This cannot be undone.` : ''}
        busy={busy}
        onConfirm={handleDeleteTask}
        onCancel={() => setTaskDeleteTarget(null)}
      />
    </div>
  )
}
