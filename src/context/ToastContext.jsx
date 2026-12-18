import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import ToastStack from '../components/ToastStack.jsx'

const ToastContext = createContext(null)

let nextToastId = 1

/**
 * Small toast system used for the "success" and "error" states after every
 * create / update / delete call.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    if (timers.current[id]) {
      clearTimeout(timers.current[id])
      delete timers.current[id]
    }
  }, [])

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = nextToastId
      nextToastId += 1
      // Keep at most three toasts on screen so they never cover the page.
      setToasts((current) => [...current, { id, message, type }].slice(-3))
      timers.current[id] = setTimeout(() => dismissToast(id), 4000)
    },
    [dismissToast],
  )

  // Clear the timers when the provider unmounts.
  useEffect(() => {
    const pending = timers.current
    return () => {
      Object.values(pending).forEach((timer) => clearTimeout(timer))
    }
  }, [])

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside a ToastProvider')
  return context
}
