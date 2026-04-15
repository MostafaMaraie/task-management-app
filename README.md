<h1 align="center">
  <img src="https://img.shields.io/badge/TaskFlow-Task%20Management-4f46e5?style=for-the-badge&logo=checkmarx&logoColor=white" alt="TaskFlow" />
</h1>

<p align="center">
  A full-stack Kanban-style task management application built with React, Node.js, Express, and MongoDB.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/JWT-Auth-000000?style=flat-square&logo=jsonwebtokens&logoColor=white" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" />
</p>

---

## Overview

**TaskFlow** is a full-stack productivity application that lets individuals and teams organize work on visual Kanban boards. It features secure JWT authentication, real-time board/task CRUD, team collaboration via email invite, multilingual support (EN/AR/FR/ES), and a dark/light theme toggle.

---

## Features

- **JWT Authentication** — Secure register/login; token stored in localStorage; auto-verified on page load
- **Kanban Boards** — Create color-coded boards with custom column sets (default: To Do / In Progress / In Review / Done)
- **Rich Tasks** — Title, description, priority levels (low/medium/high/critical), due dates, labels, assignees, and checklists
- **Team Collaboration** — Invite team members to boards by email; role-based access (owner / member)
- **Filtering & Search** — Filter tasks by priority; full-text search on title
- **Multilingual UI** — English, Arabic (RTL), French, and Spanish
- **Dark / Light Theme** — Persisted to localStorage; follows `prefers-color-scheme` by default
- **In-memory MongoDB** — Falls back to `mongodb-memory-server` automatically when no external DB is available
- **Global Error Handling** — Centralised asyncHandler + Express error middleware

---

## Tech Stack

| Layer      | Technology                                                        |
|------------|-------------------------------------------------------------------|
| Frontend   | React 18, React Router v6, Axios, CSS Modules, react-hot-toast   |
| Backend    | Node.js 18+, Express 4, Mongoose 8                               |
| Database   | MongoDB (local or Atlas) / mongodb-memory-server (dev fallback)  |
| Auth       | JSON Web Tokens (`jsonwebtoken`), bcryptjs                       |
| Validation | express-validator                                                 |
| Logging    | Morgan                                                            |

---

## Project Structure

```
Task Management Web Application/
├── backend/
│   ├── middleware/
│   │   ├── auth.js          # JWT protect middleware
│   │   └── errorHandler.js  # Global error handler + asyncHandler
│   ├── models/
│   │   ├── User.js          # User schema with bcrypt hashing
│   │   ├── Board.js         # Board schema with members
│   │   └── Task.js          # Task schema with checklist, indexes
│   ├── routes/
│   │   ├── auth.js          # POST /register, POST /login, GET /me
│   │   ├── boards.js        # CRUD boards + member management
│   │   └── tasks.js         # CRUD tasks + checklist toggle
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/index.html
    └── src/
        ├── components/
        │   ├── layout/
        │   │   └── Navbar.js        # Top navigation + avatar
        │   └── ui/
        │       ├── Button.js        # Multi-variant button
        │       ├── Input.js         # Form input with label/error
        │       ├── Modal.js         # Accessible modal dialog
        │       ├── Badge.js         # Priority badges
        │       └── Spinner.js       # Loading spinner
        ├── context/
        │   └── AuthContext.js       # Auth state + token management
        ├── pages/
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── DashboardPage.js     # Board grid + create modal
        │   ├── BoardPage.js         # Kanban columns + filters
        │   └── TaskModal.js         # Task detail / edit modal
        ├── services/
        │   └── api.js               # Axios instance + all API calls
        ├── App.js                   # Routes + protected routes
        └── index.js
```

---

## Getting Started

### Prerequisites

- **Node.js** 18 or higher ([download](https://nodejs.org))
- **npm** 9+ (bundled with Node.js)
- **MongoDB** — local installation **or** [MongoDB Atlas](https://www.mongodb.com/atlas) free tier  
  _(If neither is available the server falls back to an in-memory MongoDB automatically.)_

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/MostafaMaraie/task-management-app.git
cd task-management-app
```

#### Backend

```bash
cd backend
npm install

# Copy the example environment file and fill in your values
cp .env.example .env
```

Edit `backend/.env`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/taskmanager   # or your Atlas URI
JWT_SECRET=replace_with_a_long_random_string
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

```bash
npm run dev     # starts on http://localhost:5000
```

#### Frontend

```bash
cd ../frontend
npm install
npm start       # starts on http://localhost:3000
```

> The frontend proxies every `/api/*` request to `http://localhost:5000` via the `proxy` field in `package.json`, so no CORS configuration is needed locally.

---

## Usage

1. Open **http://localhost:3000** in your browser.
2. **Register** a new account or **log in** with an existing one.
3. From the **Dashboard**, click **New Board** to create your first Kanban board.
4. Inside a board, use the **+ Add task** button at the bottom of any column to create tasks.
5. Click a task card to open the detail modal — edit title, description, priority, due date, labels, and checklist items.
6. Click **Members** in the board header to invite team members by email.
7. Use the **search bar** and **priority filter** in the board toolbar to narrow down tasks.
8. Toggle **dark / light mode** and change the **language** (EN / AR / FR / ES) from the top navbar.

---

## Project Structure

```
task-management-app/
├── backend/
│   ├── middleware/
│   │   ├── auth.js           # JWT protect middleware
│   │   └── errorHandler.js   # Global error handler + asyncHandler
│   ├── models/
│   │   ├── User.js           # User schema (bcrypt hashing)
│   │   ├── Board.js          # Board schema (owner + members)
│   │   └── Task.js           # Task schema (checklist, indexes)
│   ├── routes/
│   │   ├── auth.js           # /api/auth  — register, login, me, profile
│   │   ├── boards.js         # /api/boards — CRUD + member management
│   │   └── tasks.js          # /api/tasks  — CRUD + checklist toggle
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── layout/
        │   │   └── Navbar.js         # Top nav + theme/lang toggle + avatar
        │   └── ui/
        │       ├── Button.js         # Multi-variant button component
        │       ├── Input.js          # Labelled input with error display
        │       ├── Modal.js          # Accessible modal dialog
        │       ├── Badge.js          # Priority colour badges
        │       └── Spinner.js        # Loading spinner
        ├── context/
        │   ├── AuthContext.js        # Auth state + token management
        │   ├── ThemeContext.js       # Dark/light theme
        │   └── LanguageContext.js    # i18n (en/ar/fr/es)
        ├── locales/                  # Translation strings
        ├── pages/
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── DashboardPage.js      # Board grid + create modal
        │   ├── BoardPage.js          # Kanban columns + filters
        │   └── TaskModal.js          # Task detail / edit modal
        ├── services/
        │   └── api.js                # Axios instance + all API helpers
        ├── App.js                    # Routes + protected-route wrappers
        └── index.js
```

---

## API Reference

### Auth — `/api/auth`

| Method | Endpoint    | Access  | Description           |
|--------|-------------|---------|-----------------------|
| POST   | `/register` | Public  | Register new user     |
| POST   | `/login`    | Public  | Login, receive JWT    |
| GET    | `/me`       | Private | Get current user      |
| PUT    | `/profile`  | Private | Update name / avatar  |

### Boards — `/api/boards`

| Method | Endpoint              | Access  | Description              |
|--------|-----------------------|---------|--------------------------|
| GET    | `/`                   | Private | List all user boards     |
| POST   | `/`                   | Private | Create board             |
| GET    | `/:id`                | Private | Get board + tasks        |
| PUT    | `/:id`                | Owner   | Update board             |
| DELETE | `/:id`                | Owner   | Delete board + all tasks |
| POST   | `/:id/members`        | Owner   | Add member by email      |
| DELETE | `/:id/members/:uid`   | Owner   | Remove member            |

### Tasks — `/api/tasks`

| Method | Endpoint                     | Access  | Description               |
|--------|------------------------------|---------|---------------------------|
| GET    | `/?boardId=`                 | Private | Get tasks (with filters)  |
| POST   | `/`                          | Private | Create task               |
| GET    | `/:id`                       | Private | Get single task           |
| PUT    | `/:id`                       | Private | Update task               |
| DELETE | `/:id`                       | Private | Delete task               |
| PUT    | `/:id/checklist/:itemId`     | Private | Toggle checklist item     |

---

## Environment Variables

| Variable     | Default                                   | Description                       |
|--------------|-------------------------------------------|-----------------------------------|
| `NODE_ENV`   | `development`                             | Environment mode                  |
| `PORT`       | `5000`                                    | Backend HTTP port                 |
| `MONGO_URI`  | `mongodb://localhost:27017/taskmanager`   | MongoDB connection string         |
| `JWT_SECRET` | —                                         | **Required** — secret signing key |
| `JWT_EXPIRE` | `7d`                                      | Token expiry duration             |
| `CLIENT_URL` | `http://localhost:3000`                   | Allowed CORS origin               |

---

## License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ by <a href="https://github.com/MostafaMaraie">MostafaMaraie</a>
</p>
