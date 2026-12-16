# Campus Flow - Student Productivity Platform

React.js course project (team of 5). A student dashboard that keeps courses, tasks,
deadlines and progress in one place, built with **React + Vite + React Router + Axios**
and a **JSON Server** mock API.

---

## 1. What you need

- Node.js 18 or newer (`node -v` to check)
- npm (comes with Node)

## 2. Install (once)

```bash
npm install
```

## 3. Run it (two terminals)

Terminal 1 - the mock API on port 3001:

```bash
npm run api
```

Terminal 2 - the React app on port 5173:

```bash
npm run dev
```

Then open **http://localhost:5173** in the browser.

Shortcut: `npm start` runs both at the same time in one terminal (it uses `concurrently`).

> The API must be running before you open the app. If it is not, the app shows a red
> "Could not load data" banner with a *Try again* button instead of crashing.

## 4. Reset the demo data

Every add / edit / delete is written into `db.json`, so after a demo the data is changed.
To put the original 4 courses and 10 tasks back:

```bash
npm run reset
```

## 5. Project structure

```
campus-flow/
├── db.json                  mock database (courses, tasks, profile)
├── db.seed.json             the original demo data, used by npm run reset
├── vite.config.js           Vite config + proxy from /api to http://localhost:3001
├── index.html
├── README.md
├── REQUIREMENTS-CHECKLIST.md  every brief requirement mapped to its file
├── TEAM-SPLIT.md            who owns which part (for the GitHub contributions)
└── src/
    ├── main.jsx             React root + BrowserRouter
    ├── App.jsx              providers + route table
    ├── constants.js         statuses, priorities, empty form values
    ├── api/
    │   ├── client.js        one axios instance + error message helper
    │   ├── courses.js       GET, POST, PUT, DELETE for /courses
    │   ├── tasks.js         GET, POST, PUT, PATCH, DELETE for /tasks
    │   └── profile.js       GET, PUT, PATCH for /profile
    ├── context/
    │   ├── DataContext.jsx  loads courses, tasks and profile; all CRUD goes through it
    │   ├── ToastContext.jsx success / error toasts
    │   └── ThemeContext.jsx light / dark theme
    ├── components/
    │   ├── Layout.jsx       header, navigation, error banner, <Outlet />
    │   ├── ConfirmModal.jsx reusable confirmation modal (createPortal + useRef focus)
    │   ├── Modal.jsx        generic modal used by the forms
    │   ├── CourseForm.jsx   add / edit course (useRef autofocus)
    │   ├── TaskForm.jsx     add / edit task (useRef autofocus)
    │   ├── TaskTable.jsx    task table with inline status update
    │   ├── FiltersBar.jsx   search, filters and sorting controls
    │   ├── StatCard.jsx, StatusBadge.jsx, PriorityBadge.jsx,
    │   ├── PageLoader.jsx, ErrorBanner.jsx, EmptyState.jsx, ToastStack.jsx
    ├── pages/
    │   ├── Dashboard.jsx    totals, status stats, deadlines, recent updates
    │   ├── Courses.jsx      course list + add / edit / delete
    │   ├── CourseDetail.jsx /courses/:courseId
    │   ├── Tasks.jsx        task list + search / filter / sort
    │   ├── TaskDetail.jsx   /tasks/:taskId + status update
    │   ├── Profile.jsx      profile form + theme selection
    │   └── NotFound.jsx     any unknown URL
    ├── utils/format.js      date helpers, overdue check, sort functions
    └── styles/global.css    all styling, light and dark themes
```

## 6. Routes

| URL | Page |
| --- | --- |
| `/` | Dashboard |
| `/courses` | Courses list |
| `/courses/:courseId` | Course detail (dynamic) |
| `/tasks` | Tasks list |
| `/tasks/:taskId` | Task detail (dynamic) |
| `/profile` | Profile and settings |
| anything else | Not Found (404) page |

## 7. The mock API

`json-server` turns `db.json` into a REST API. The app never touches `db.json` directly,
it always goes through axios.

| Method | Endpoint | Used for |
| --- | --- | --- |
| GET | `/courses` | load all courses |
| POST | `/courses` | add a course |
| PUT | `/courses/:id` | edit a course |
| DELETE | `/courses/:id` | delete a course (its tasks are deleted too) |
| GET | `/tasks` | load all tasks |
| POST | `/tasks` | add a task |
| PUT | `/tasks/:id` | edit a task |
| PATCH | `/tasks/:id` | change only the status |
| DELETE | `/tasks/:id` | delete a task |
| GET / PUT | `/profile` | load / save the profile |
| PATCH | `/profile` | save one preference (the theme) |

Vite forwards `/api/...` to `http://localhost:3001/...` (see `vite.config.js`), so the
browser never has a CORS problem. The API is also reachable directly at
`http://localhost:3001/courses`.

## 8. Data model

```json
course: { "id": 1, "name": "...", "code": "CS 421", "instructor": "...",
          "description": "...", "createdAt": "...", "updatedAt": "..." }

task:   { "id": 1, "title": "...", "description": "...", "courseId": 1,
          "dueDate": "2026-12-15", "priority": "Low | Medium | High",
          "status": "To Do | In Progress | Completed",
          "createdAt": "...", "updatedAt": "..." }

profile: { "id": 1, "name": "...", "email": "...", "studentId": "...",
           "major": "...", "bio": "...", "theme": "light | dark" }
```

## 9. Small screens and page states

- **Phones and tablets.** Below 860px the task table becomes a list of cards: the
  header row is hidden and each cell shows its own label (`data-label` in
  `TaskTable.jsx`). Nothing is clipped and nothing scrolls sideways. The dashboard
  cards go from 6 to 3 to 2 columns, the filter bar goes to one column, and the
  navigation wraps under the logo.
- **Loading.** `PageLoader` while a page waits for the API, and the buttons read
  "Saving..." / "Deleting..." while a request is running.
- **Error.** A red banner with a working *Try again* button, plus a red toast when a
  create / edit / delete fails (the form stays open so nothing is lost).
- **Empty.** Each list has its own message and a way forward: no courses, no tasks,
  a course with no tasks, a search with no results, and an empty dashboard.

## 10. Troubleshooting

| Problem | Fix |
| --- | --- |
| Red banner "Cannot reach the API" | Start the API: `npm run api` |
| Port 3001 already in use | Stop the other process, or run `npx json-server --watch db.json --port 3001` |
| Port 5173 already in use | Vite asks to use another port, answer `y` |
| Deleted too much while testing | `npm run reset` |
| `npm install` fails | Check your Node version (`node -v` must be 18+) |
