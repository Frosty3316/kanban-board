# 📝 WebSocket-Powered Kanban Board

A real-time Kanban board built with React, Socket.IO, Vitest, and Playwright.

This project implements a fully functional task management board with real-time synchronization, drag-and-drop functionality, file attachments, and comprehensive test coverage.

---

## 🚀 Features

**✅ Core Kanban Features**
  - Create tasks
  - Update tasks (priority, category, attachments)
  - Delete individual tasks
  - Move tasks between columns via drag & drop
  - Clear all tasks
  - Real-time updates across multiple clients

**📂 Task Attributes**
- Priority: Low, Medium, High
- Category: Bug, Feature, Enhancement
- Attachments:
    - PNG, JPEG images (with preview)
    - PDF files
    - Invalid file types rejected with error message
- Individual attachment removal

**📊 Live Task Progress Graph**
- Displays number of tasks in:
    - To Do
    - In Progress
    - Done
- Shows completion percentage
- Updates in real time as tasks change

---

## 🧰 Tech Stack

- Frontend: React (Vite), React DnD, React Select, Recharts, Socket.IO Client
- Backend: Node.js, Express, Socket.IO
- Testing: Vitest, React Testing Library, Playwright (E2E)

---

## 🔌 WebSocket Events

The backend implements the following Socket.IO events:

- `task:create` – Create a new task
- `task:update` – Update task properties (priority, category, attachments)
- `task:move` – Move task between columns
- `task:delete` – Remove a task
- `sync:tasks` – Sync all tasks for newly connected clients

A REST endpoint `/reset` is also implemented to clear in-memory state for E2E test isolation.

---

## 📂 Project Structure

```
websocket-kanban-vitest-playwright
│
├── backend/
│   ├── server.js
│   ├── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── KanbanBoard.jsx
│   │   ├── tests/
│   │   │   ├── unit/
│   │   │   ├── integration/
│   │   │   ├── e2e/
│   │   ├── socket.js
│   │   ├── main.jsx
│   │   ├── index.css
│   │
│   ├── vite.config.js
│   ├── playwright.config.js
│   ├── package.json
│
└── README.md
```

---

## 🛠️ Installation & Setup

### 1️⃣ Clone the repo

```bash
git clone <repo-url>
cd websocket-kanban-vitest-playwright
```

### 2️⃣ Install Backend Dependencies

```bash
cd backend
npm install
```

Start backend:
```bash
node server.js
```

Backend runs on:
```bash
http://localhost:5000
```

### 3️⃣ Install Frontend Dependencies

```bash
cd frontend
npm install
```

Start frontend:
```bash
npm run dev
```

Frontend runs on:
```bash
http://localhost:5173
```

---

## 🧪 Running Tests

### Unit + Integration Tests

From frontend:
```bash
npm run test:run
```

Covers:
- Task creation
- Enter key handling
- Delete task logic
- WebSocket event handling
- State synchronization
- React DnD context handling

### End-to-End Tests (Playwright)

Make sure backend is running.

Then from frontend:
```bash
npm run test:e2e
```
Covers:
- Create task
- Delete task
- Change priority
- Graph updates
- Backend state isolation between tests

---

## 🧠 Testing Strategy

**Unit Tests**
- Mocked WebSocket events
- Verified event emission
- Verified UI interactions (click, keyboard)

**Integration Tests**
- Simulated server-side WebSocket callbacks
- Verified UI state updates from task:move and sync:tasks

**E2E Tests**
- Real browser automation using Playwright
- Backend /reset endpoint used to ensure test isolation
- Stable selectors using data-testid

---

## 🔄 Real-Time Behavior

- Multiple browser tabs stay synchronized
- All task operations propagate instantly via WebSockets
- Graph updates automatically as tasks move between columns
- Verified by running multiple browser tabs simultaneously

---

## 🧹 State Management

- Tasks stored in backend memory (in-memory storage as permitted by assignment)
- Frontend subscribes to WebSocket events
- React state updated on each server event
- Deterministic backend reset used for E2E stability

---

## 📈 Evaluation Criteria Coverage

| Criteria                  | Implementation                                    |
| ------------------------- | ------------------------------------------------- |
| WebSocket Implementation  | Real-time events, sync handling                   |
| React Component Structure | Modular components, separation of concerns        |
| Testing                   | Unit, integration, and E2E implemented            |
| Code Quality              | Clean structure, no global state misuse           |
| UI/UX                     | Responsive layout, drag-and-drop, visual progress |

---

## 🎯 Final Notes

- No database required; tasks stored in-memory as permitted.
- All required features implemented.
- All required tests passing.
- Real-time functionality verified across multiple clients.