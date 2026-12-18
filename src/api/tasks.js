import { api } from './client.js'

export async function fetchTasks() {
  const response = await api.get('/tasks')
  return response.data
}

export async function fetchTask(id) {
  const response = await api.get(`/tasks/${id}`)
  return response.data
}

export async function createTask(values) {
  const now = new Date().toISOString()
  const response = await api.post('/tasks', { ...values, createdAt: now, updatedAt: now })
  return response.data
}

/** PUT replaces the whole task record, so we send every field. */
export async function updateTask(id, values) {
  const response = await api.put(`/tasks/${id}`, {
    ...values,
    updatedAt: new Date().toISOString(),
  })
  return response.data
}

/** PATCH changes only the fields we send (used for the quick status update). */
export async function patchTask(id, changes) {
  const response = await api.patch(`/tasks/${id}`, {
    ...changes,
    updatedAt: new Date().toISOString(),
  })
  return response.data
}

export async function deleteTask(id) {
  const response = await api.delete(`/tasks/${id}`)
  return response.data
}
