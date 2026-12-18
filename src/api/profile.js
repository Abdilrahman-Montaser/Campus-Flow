import { api } from './client.js'

export async function fetchProfile() {
  const response = await api.get('/profile')
  return response.data
}

/** PUT saves the whole profile form. */
export async function saveProfile(values) {
  const response = await api.put('/profile', values)
  return response.data
}

/** PATCH changes a single preference, for example the theme. */
export async function patchProfile(changes) {
  const response = await api.patch('/profile', changes)
  return response.data
}
