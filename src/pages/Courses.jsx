import { useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmModal from '../components/ConfirmModal.jsx'
import CourseForm from '../components/CourseForm.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Modal from '../components/Modal.jsx'
import PageLoader from '../components/PageLoader.jsx'
import { useData } from '../context/DataContext.jsx'

export default function Courses() {
  const { courses, tasks, loading, error, addCourse, editCourse, removeCourse } = useData()
  const [formState, setFormState] = useState(null) // null | { mode: 'create' } | { mode: 'edit', course }
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  if (loading) return <PageLoader />
  if (error) {
    return (
      <EmptyState
        title="Data unavailable"
        message="The API did not answer. Start it with npm run api, then press Try again."
      />
    )
  }

  function taskCount(courseId) {
    return tasks.filter((task) => task.courseId === courseId).length
  }

  async function handleSubmit(values) {
    const saved =
      formState?.mode === 'edit'
        ? await editCourse(formState.course.id, values)
        : await addCourse(values)
    if (saved) setFormState(null)
    return saved
  }

  async function handleDelete() {
    setDeleting(true)
    const removed = await removeCourse(deleteTarget.id)
    setDeleting(false)
    if (removed) setDeleteTarget(null)
  }

  const tasksInTarget = deleteTarget ? taskCount(deleteTarget.id) : 0

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Courses</h1>
          <p className="page__subtitle">
            {courses.length} course(s) this semester, with the tasks attached to each one.
          </p>
        </div>
        <div className="page__actions">
          <button type="button" className="button" onClick={() => setFormState({ mode: 'create' })}>
            Add course
          </button>
        </div>
      </header>

      {courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          message="Add your first course to start organising your tasks."
          action={
            <button type="button" className="button" onClick={() => setFormState({ mode: 'create' })}>
              Add course
            </button>
          }
        />
      ) : (
        <div className="card-grid">
          {courses.map((course) => (
            <article key={course.id} className="course-card">
              <div className="course-card__head">
                <span className="course-card__code">{course.code}</span>
                <span className="course-card__count">{taskCount(course.id)} task(s)</span>
              </div>
              <h2 className="course-card__title">
                <Link to={`/courses/${course.id}`}>{course.name}</Link>
              </h2>
              <p className="course-card__instructor">{course.instructor || 'No instructor set'}</p>
              <p className="course-card__description">
                {course.description || 'No description yet.'}
              </p>
              <div className="course-card__actions">
                <Link className="button button--ghost button--small" to={`/courses/${course.id}`}>
                  Open
                </Link>
                <button
                  type="button"
                  className="button button--ghost button--small"
                  onClick={() => setFormState({ mode: 'edit', course })}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="button button--danger-ghost button--small"
                  onClick={() => setDeleteTarget(course)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {formState && (
        <Modal
          title={formState.mode === 'edit' ? 'Edit course' : 'Add course'}
          onClose={() => setFormState(null)}
        >
          <CourseForm
            initialValues={formState.course}
            onSubmit={handleSubmit}
            onCancel={() => setFormState(null)}
            submitLabel={formState.mode === 'edit' ? 'Save changes' : 'Add course'}
          />
        </Modal>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete course?"
        message={
          deleteTarget
            ? `"${deleteTarget.name}" will be removed.${
                tasksInTarget > 0
                  ? ` Its ${tasksInTarget} task(s) will be deleted too, so no task is left without a course.`
                  : ''
              } This cannot be undone.`
            : ''
        }
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
