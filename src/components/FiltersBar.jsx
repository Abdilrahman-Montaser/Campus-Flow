import { PRIORITIES, STATUSES } from '../constants.js'

/**
 * Search, filter and sort controls for the task list.
 * Every control writes into one filters object, so the filters combine.
 */
export default function FiltersBar({ filters, onChange, onReset, courses, shownCount, totalCount }) {
  function update(field) {
    return (event) => onChange({ ...filters, [field]: event.target.value })
  }

  const isFiltered =
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.courseId !== 'All'

  return (
    <section className="filters" aria-label="Search, filter and sort tasks">
      <div className="filters__grid">
        <label className="field field--search">
          <span className="field__label">Search by title</span>
          <input
            className="input"
            type="search"
            value={filters.search}
            onChange={update('search')}
            placeholder="Type a task title..."
          />
        </label>

        <label className="field">
          <span className="field__label">Status</span>
          <select className="input" value={filters.status} onChange={update('status')}>
            <option value="All">All statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Priority</span>
          <select className="input" value={filters.priority} onChange={update('priority')}>
            <option value="All">All priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Course</span>
          <select className="input" value={filters.courseId} onChange={update('courseId')}>
            <option value="All">All courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} - {course.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Sort by</span>
          <select className="input" value={filters.sort} onChange={update('sort')}>
            <option value="dueDate">Due date (soonest)</option>
            <option value="priority">Priority (high first)</option>
            <option value="updated">Recently updated</option>
          </select>
        </label>
      </div>

      <div className="filters__footer">
        <span className="filters__count">
          Showing <strong>{shownCount}</strong> of {totalCount} tasks
        </span>
        <button
          type="button"
          className="button button--ghost button--small"
          onClick={onReset}
          disabled={!isFiltered}
        >
          Clear filters
        </button>
      </div>
    </section>
  )
}
