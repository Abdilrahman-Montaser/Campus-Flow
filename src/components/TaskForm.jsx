import { useEffect, useRef, useState } from 'react'
import { PRIORITIES, STATUSES } from '../constants.js'

/**
 * Add / edit form for a task.
 * The title input is focused automatically when the form opens (useRef, bonus B).
 */
export default function TaskForm({ initialValues, courses, onSubmit, onCancel, submitLabel = 'Save task' }) {
  const [values, setValues] = useState({
    title: initialValues?.title ?? '',
    description: initialValues?.description ?? '',
    courseId: initialValues?.courseId ? String(initialValues.courseId) : '',
    dueDate: initialValues?.dueDate ?? '',
    priority: initialValues?.priority ?? 'Medium',
    status: initialValues?.status ?? 'To Do',
  })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const titleInputRef = useRef(null)

  useEffect(() => {
    titleInputRef.current?.focus()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!values.title.trim()) {
      setFormError('Task title is required.')
      titleInputRef.current?.focus()
      return
    }
    if (!values.courseId) {
      setFormError('Choose the course this task belongs to.')
      return
    }
    if (!values.dueDate) {
      setFormError('Pick a due date.')
      return
    }

    setFormError('')
    setSaving(true)
    const saved = await onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      courseId: Number(values.courseId),
      dueDate: values.dueDate,
      priority: values.priority,
      status: values.status,
    })
    setSaving(false)
    if (!saved) setFormError('The task was not saved. Check that the API is running.')
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span className="field__label">Task title</span>
        <input
          ref={titleInputRef}
          className="input"
          name="title"
          value={values.title}
          onChange={handleChange}
          placeholder="Usability test report"
        />
      </label>

      <label className="field">
        <span className="field__label">Description</span>
        <textarea
          className="input input--textarea"
          name="description"
          rows={3}
          value={values.description}
          onChange={handleChange}
          placeholder="What has to be done"
        />
      </label>

      <div className="form__row">
        <label className="field">
          <span className="field__label">Course</span>
          <select className="input" name="courseId" value={values.courseId} onChange={handleChange}>
            <option value="">Select a course</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} - {course.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Due date</span>
          <input
            className="input"
            type="date"
            name="dueDate"
            value={values.dueDate}
            onChange={handleChange}
          />
        </label>
      </div>

      <div className="form__row">
        <label className="field">
          <span className="field__label">Priority</span>
          <select className="input" name="priority" value={values.priority} onChange={handleChange}>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Status</span>
          <select className="input" name="status" value={values.status} onChange={handleChange}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      {formError && <p className="form__error">{formError}</p>}

      <div className="form__actions">
        <button type="button" className="button button--ghost" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="button" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  )
}
