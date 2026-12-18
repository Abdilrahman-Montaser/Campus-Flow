import axios from 'axios'

/**
 * One axios instance for the whole app.
 * "/api" is forwarded to http://localhost:3001 by the Vite proxy (see vite.config.js).
 * You can override it with a VITE_API_URL variable in a .env file.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

/** Turns any axios error into one sentence we can show on screen. */
export function getErrorMessage(error) {
  if (error.response) {
    return `The API answered with status ${error.response.status}.`
  }
  if (error.request) {
    return 'Cannot reach the API. Is "npm run api" running on port 3001?'
  }
  return error.message || 'Something went wrong.'
}
