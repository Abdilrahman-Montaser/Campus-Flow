import { useEffect, useRef, useState } from 'react'

/**
 * Add / edit form for a course.
 * The name input is focused automatically when the form opens (useRef, bonus B).
 */
export default function CourseForm({ initialValues, onSubmit, onCancel, submitLabel = 'Save course' }) {
  const [values, setValues] = useState({
    name: initialValues?.name ?? '',
    code: initialValues?.code ?? '',
    instructor: initialValues?.instructor ?? '',
    description: initialValues?.description ?? '',
  })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const nameInputRef = useRef(null)

  useEffect(() => {
    nameInputRef.current?.focus()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!values.name.trim()) {
      setFormError('Course name is required.')
      nameInputRef.current?.focus()
      return
    }
    if (!values.code.trim()) {
      setFormError('Course code is required.')
      return
    }

    setFormError('')
    setSaving(true)
    const saved = await onSubmit({
      name: values.name.trim(),
      code: values.code.trim(),
      instructor: values.instructor.trim(),
      description: values.description.trim(),
    })
    setSaving(false)
    if (!saved) setFormError('The course was not saved. Check that the API is running.')
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form__row">
        <label className="field">
          <span className="field__label">Course name</span>
          <input
            ref={nameInputRef}
            className="input"
            name="name"
            value={values.name}
            onChange={handleChange}
            placeholder="Human Computer Interaction"
          />
        </label>
        <label className="field">
          <span className="field__label">Course code</span>
          <input
            className="input"
            name="code"
            value={values.code}
            onChange={handleChange}
            placeholder="CS 421"
          />
        </label>
      </div>

      <label className="field">
        <span className="field__label">Instructor</span>
        <input
          className="input"
          name="instructor"
          value={values.instructor}
          onChange={handleChange}
          placeholder="Dr. Sara Adel"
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
          placeholder="What this course covers"
        />
      </label>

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
