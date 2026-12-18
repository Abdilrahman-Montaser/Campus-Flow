import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getErrorMessage } from '../api/client.js'
import { createCourse, deleteCourse, fetchCourses, updateCourse } from '../api/courses.js'
import { fetchProfile, patchProfile, saveProfile } from '../api/profile.js'
import { createTask, deleteTask, fetchTasks, patchTask, updateTask } from '../api/tasks.js'
import { useToast } from './ToastContext.jsx'

const DataContext = createContext(null)

/**
 * DataContext is the single place that talks to the API for courses, tasks and
 * the profile. Pages read the lists from here, and every create / update /
 * delete goes through here too, so the screen always matches the server:
 * each call returns the saved record and we put that record back into state.
 */
export function DataProvider({ children }) {
  const [courses, setCourses] = useState([])
  const [tasks, setTasks] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { showToast } = useToast()

  /** GET everything the app needs, in parallel. */
  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [courseList, taskList, profileData] = await Promise.all([
        fetchCourses(),
        fetchTasks(),
        fetchProfile(),
      ])
      setCourses(courseList)
      setTasks(taskList)
      setProfile(profileData)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  /* ------------------------------- courses ------------------------------- */

  const addCourse = useCallback(
    async (values) => {
      try {
        const created = await createCourse(values)
        setCourses((current) => [...current, created])
        showToast(`Course "${created.name}" added.`)
        return created
      } catch (err) {
        showToast(getErrorMessage(err), 'error')
        return null
      }
    },
    [showToast],
  )

  const editCourse = useCallback(
    async (id, values) => {
      try {
        const updated = await updateCourse(id, values)
        setCourses((current) => current.map((course) => (course.id === updated.id ? updated : course)))
        showToast(`Course "${updated.name}" updated.`)
        return updated
      } catch (err) {
        showToast(getErrorMessage(err), 'error')
        return null
      }
    },
    [showToast],
  )

  /**
   * Deleting a course also deletes its tasks, so no task is left pointing at a
   * course that no longer exists.
   */
  const removeCourse = useCallback(
    async (id) => {
      const course = courses.find((item) => item.id === id)
      const relatedTasks = tasks.filter((task) => task.courseId === id)
      try {
        await Promise.all(relatedTasks.map((task) => deleteTask(task.id)))
        await deleteCourse(id)
        setCourses((current) => current.filter((item) => item.id !== id))
        setTasks((current) => current.filter((task) => task.courseId !== id))
        showToast(
          relatedTasks.length
            ? `Course "${course?.name ?? id}" and ${relatedTasks.length} task(s) deleted.`
            : `Course "${course?.name ?? id}" deleted.`,
        )
        return true
      } catch (err) {
        showToast(getErrorMessage(err), 'error')
        return false
      }
    },
    [courses, tasks, showToast],
  )

  /* -------------------------------- tasks -------------------------------- */

  const addTask = useCallback(
    async (values) => {
      try {
        const created = await createTask(values)
        setTasks((current) => [...current, created])
        showToast(`Task "${created.title}" added.`)
        return created
      } catch (err) {
        showToast(getErrorMessage(err), 'error')
        return null
      }
    },
    [showToast],
  )

  const editTask = useCallback(
    async (id, values) => {
      try {
        const updated = await updateTask(id, values)
        setTasks((current) => current.map((task) => (task.id === updated.id ? updated : task)))
        showToast(`Task "${updated.title}" updated.`)
        return updated
      } catch (err) {
        showToast(getErrorMessage(err), 'error')
        return null
      }
    },
    [showToast],
  )

  /** PATCH only the status field, from the list or the detail page. */
  const changeTaskStatus = useCallback(
    async (id, status) => {
      try {
        const updated = await patchTask(id, { status })
        setTasks((current) => current.map((task) => (task.id === updated.id ? updated : task)))
        showToast(`Status changed to "${updated.status}".`)
        return updated
      } catch (err) {
        showToast(getErrorMessage(err), 'error')
        return null
      }
    },
    [showToast],
  )

  const removeTask = useCallback(
    async (id) => {
      const task = tasks.find((item) => item.id === id)
      try {
        await deleteTask(id)
        setTasks((current) => current.filter((item) => item.id !== id))
        showToast(`Task "${task?.title ?? id}" deleted.`)
        return true
      } catch (err) {
        showToast(getErrorMessage(err), 'error')
        return false
      }
    },
    [tasks, showToast],
  )

  /* ------------------------------- profile ------------------------------- */

  const updateProfile = useCallback(
    async (values) => {
      try {
        const saved = await saveProfile(values)
        setProfile(saved)
        showToast('Profile saved.')
        return saved
      } catch (err) {
        showToast(getErrorMessage(err), 'error')
        return null
      }
    },
    [showToast],
  )

  /** PATCH a single preference on the profile (the theme). */
  const updatePreference = useCallback(
    async (changes) => {
      try {
        const saved = await patchProfile(changes)
        setProfile(saved)
        return saved
      } catch (err) {
        showToast(getErrorMessage(err), 'error')
        return null
      }
    },
    [showToast],
  )

  const value = useMemo(
    () => ({
      courses,
      tasks,
      profile,
      loading,
      error,
      reload,
      addCourse,
      editCourse,
      removeCourse,
      addTask,
      editTask,
      changeTaskStatus,
      removeTask,
      updateProfile,
      updatePreference,
    }),
    [
      courses,
      tasks,
      profile,
      loading,
      error,
      reload,
      addCourse,
      editCourse,
      removeCourse,
      addTask,
      editTask,
      changeTaskStatus,
      removeTask,
      updateProfile,
      updatePreference,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used inside a DataProvider')
  return context
}
