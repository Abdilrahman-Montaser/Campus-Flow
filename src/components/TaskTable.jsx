import { Link } from 'react-router-dom'
import { STATUSES } from '../constants.js'
import { formatDate, isOverdue } from '../utils/format.js'
import PriorityBadge from './PriorityBadge.jsx'

/**
 * The task table used on the Tasks page and on the course page.
 * The status cell is a select, so a status update is one PATCH request.
 *
 * Every cell carries a data-label. On a narrow screen the CSS hides the table
 * header and shows those labels next to each value, so the table becomes a list
 * of cards instead of a table you have to scroll sideways.
 */
export default function TaskTable({ tasks, courses, onStatusChange, onEdit, onDelete, showCourse = true }) {
  function courseLabel(courseId) {
    const course = courses.find((item) => item.id === courseId)
    return course ? `${course.code} - ${course.name}` : 'No course'
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Task</th>
            {showCourse && <th scope="col">Course</th>}
            <th scope="col">Due date</th>
            <th scope="col">Priority</th>
            <th scope="col">Status</th>
            <th scope="col" className="table__actions-head">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id}>
              <td className="table__cell-title" data-label="Task">
                <Link className="table__title" to={`/tasks/${task.id}`}>
                  {task.title}
                </Link>
              </td>
              {showCourse && (
                <td className="table__muted" data-label="Course">
                  {courseLabel(task.courseId)}
                </td>
              )}
              <td
                className={isOverdue(task) ? 'table__due table__due--late' : 'table__due'}
                data-label="Due date"
              >
                {formatDate(task.dueDate)}
                {isOverdue(task) && <span className="table__late-flag">Overdue</span>}
              </td>
              <td data-label="Priority">
                <PriorityBadge priority={task.priority} />
              </td>
              <td data-label="Status">
                <select
                  className="input input--compact"
                  value={task.status}
                  aria-label={`Status of ${task.title}`}
                  onChange={(event) => onStatusChange(task.id, event.target.value)}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </td>
              <td data-label="Actions">
                <div className="table__actions">
                  <Link className="button button--ghost button--small" to={`/tasks/${task.id}`}>
                    View
                  </Link>
                  {onEdit && (
                    <button
                      type="button"
                      className="button button--ghost button--small"
                      onClick={() => onEdit(task)}
                    >
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      className="button button--danger-ghost button--small"
                      onClick={() => onDelete(task)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
