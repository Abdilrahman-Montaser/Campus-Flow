export const STATUSES = ['To Do', 'In Progress', 'Completed']
export const PRIORITIES = ['Low', 'Medium', 'High']

export const PRIORITY_RANK = { Low: 1, Medium: 2, High: 3 }

export const DEFAULT_COURSE = {
  name: '',
  code: '',
  instructor: '',
  description: '',
}

export const DEFAULT_TASK = {
  title: '',
  description: '',
  courseId: '',
  dueDate: '',
  priority: 'Medium',
  status: 'To Do',
}
