import { useEffect, useRef, useState } from 'react'
import EmptyState from '../components/EmptyState.jsx'
import PageLoader from '../components/PageLoader.jsx'
import { useData } from '../context/DataContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'

export default function Profile() {
  const { profile, loading, error, reload, updateProfile, updatePreference } = useData()
  const { theme, setTheme } = useTheme()
  const [values, setValues] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const nameInputRef = useRef(null)

  useEffect(() => {
    if (profile) {
      setValues({
        name: profile.name ?? '',
        email: profile.email ?? '',
        studentId: profile.studentId ?? '',
        major: profile.major ?? '',
        bio: profile.bio ?? '',
      })
    }
  }, [profile])

  if (loading) return <PageLoader label="Loading your profile..." />

  if (error || !profile) {
    return (
      <div className="page">
        <header className="page__header">
          <div>
            <h1 className="page__title">Profile and settings</h1>
            <p className="page__subtitle">Your details and how the app looks.</p>
          </div>
        </header>
        <EmptyState
          title="Profile unavailable"
          message="The API did not answer, so your details could not be loaded."
          action={
            <button type="button" className="button" onClick={reload}>
              Try again
            </button>
          }
        />
      </div>
    )
  }

  if (!values) return <PageLoader label="Loading your profile..." />

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!values.name.trim()) {
      setFormError('Your name is required.')
      nameInputRef.current?.focus()
      return
    }
    if (!values.email.trim()) {
      setFormError('Your email is required.')
      return
    }
    setFormError('')
    setSaving(true)
    const saved = await updateProfile({ ...values, theme })
    setSaving(false)
    if (!saved) setFormError('The profile was not saved. Check that the API is running.')
  }

  async function handleThemeChange(nextTheme) {
    setTheme(nextTheme)
    await updatePreference({ theme: nextTheme })
  }

  const initials = values.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Profile and settings</h1>
          <p className="page__subtitle">Your details and how the app looks.</p>
        </div>
      </header>

      <div className="two-columns two-columns--profile">
        <section className="panel profile-card">
          <div className="profile-card__avatar" aria-hidden="true">
            {initials || 'CF'}
          </div>
          <h2 className="profile-card__name">{values.name || 'Your name'}</h2>
          <p className="profile-card__meta">{values.email || 'Your email'}</p>
          <dl className="detail-list detail-list--compact">
            <div>
              <dt>Student ID</dt>
              <dd>{values.studentId || 'Not set'}</dd>
            </div>
            <div>
              <dt>Major</dt>
              <dd>{values.major || 'Not set'}</dd>
            </div>
          </dl>
          <p className="profile-card__bio">{values.bio || 'No bio yet.'}</p>
        </section>

        <div className="stack">
          <section className="panel">
            <header className="panel__header">
              <h2 className="panel__title">Basic information</h2>
            </header>

            <form className="form" onSubmit={handleSubmit} noValidate>
              <div className="form__row">
                <label className="field">
                  <span className="field__label">Full name</span>
                  <input
                    ref={nameInputRef}
                    className="input"
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                  />
                </label>
                <label className="field">
                  <span className="field__label">Email</span>
                  <input
                    className="input"
                    type="email"
                    name="email"
                    value={values.email}
                    onChange={handleChange}
                  />
                </label>
              </div>

              <div className="form__row">
                <label className="field">
                  <span className="field__label">Student ID</span>
                  <input
                    className="input"
                    name="studentId"
                    value={values.studentId}
                    onChange={handleChange}
                  />
                </label>
                <label className="field">
                  <span className="field__label">Major</span>
                  <input
                    className="input"
                    name="major"
                    value={values.major}
                    onChange={handleChange}
                  />
                </label>
              </div>

              <label className="field">
                <span className="field__label">Short bio</span>
                <textarea
                  className="input input--textarea"
                  name="bio"
                  rows={3}
                  value={values.bio}
                  onChange={handleChange}
                />
              </label>

              {formError && <p className="form__error">{formError}</p>}

              <div className="form__actions">
                <button type="submit" className="button" disabled={saving}>
                  {saving ? 'Saving...' : 'Save profile'}
                </button>
              </div>
            </form>
          </section>

          <section className="panel">
            <header className="panel__header">
              <h2 className="panel__title">Appearance</h2>
            </header>
            <p className="panel__hint">
              Pick a theme. The choice is saved on your profile with a PATCH request and kept in the
              browser as well.
            </p>
            <div className="theme-options">
              <button
                type="button"
                className={`theme-option ${theme === 'light' ? 'theme-option--active' : ''}`}
                onClick={() => handleThemeChange('light')}
              >
                <span className="theme-option__preview theme-option__preview--light" aria-hidden="true" />
                Light
              </button>
              <button
                type="button"
                className={`theme-option ${theme === 'dark' ? 'theme-option--active' : ''}`}
                onClick={() => handleThemeChange('dark')}
              >
                <span className="theme-option__preview theme-option__preview--dark" aria-hidden="true" />
                Dark
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
