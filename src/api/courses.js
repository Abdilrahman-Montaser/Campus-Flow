import { api } from './client.js'

export async function fetchCourses() {
  const response = await api.get('/courses')
  return response.data
}

export async function fetchCourse(id) {
  const response = await api.get(`/courses/${id}`)
  return response.data
}

export async function createCourse(values) {
  const now = new Date().toISOString()
  const response = await api.post('/courses', { ...values, createdAt: now, updatedAt: now })
  return response.data
}

/** PUT replaces the whole course record, so we send every field. */
export async function updateCourse(id, values) {
  const response = await api.put(`/courses/${id}`, {
    ...values,
    updatedAt: new Date().toISOString(),
  })
  return response.data
}

export async function deleteCourse(id) {
  const response = await api.delete(`/courses/${id}`)
  return response.data
}
