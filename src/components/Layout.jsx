import { Link, NavLink, Outlet } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import ErrorBanner from './ErrorBanner.jsx'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/courses', label: 'Courses' },
  { to: '/tasks', label: 'Tasks' },
  { to: '/profile', label: 'Profile' },
]

export default function Layout() {
  const { error, reload } = useData()
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="app">
      <header className="app__header">
        <div className="container app__header-inner">
          <Link to="/" className="brand">
            <span className="brand__mark">CF</span>
            <span className="brand__text">
              Campus Flow
              <small>Student productivity platform</small>
            </span>
          </Link>

          <nav className="nav" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? 'nav__link nav__link--active' : 'nav__link')}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button type="button" className="button button--ghost button--small" onClick={toggleTheme}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </header>

      <main className="app__main">
        <div className="container">
          {error && <ErrorBanner message={error} onRetry={reload} />}
          <Outlet />
        </div>
      </main>

      <footer className="app__footer">
        <div className="container">Campus Flow - React.js course project - team of 5</div>
      </footer>
    </div>
  )
}
