# MyTasks – Personal Productivity Manager

MyTasks is a full-stack personal task and productivity application built with React, Node.js, Express, and MongoDB. It features a Cozy Productivity interface, JWT authentication with bcrypt password hashing, a live statistics dashboard, full task CRUD with search/filtering/sorting, a 25-minute Pomodoro Focus Mode, an interactive monthly calendar, productivity analytics, and user profile management.

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS, Recharts, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Authentication:** JSON Web Tokens (JWT) & `bcryptjs`

## Project Structure

```text
├── backend/
│   ├── config/          # MongoDB connection & JWT secret config
│   ├── controllers/     # Auth & task route controllers
│   ├── middleware/      # JWT verification & ownership guards
│   ├── models/          # Mongoose User & Task schemas
│   ├── routes/          # Express API routes
│   ├── app.ts           # Express app factory
│   └── server.ts        # Standalone backend entrypoint
├── src/
│   ├── assets/          # Generated Cozy Productivity illustrations
│   ├── components/      # Reusable cards, modals, charts, calendar widget
│   ├── hooks/           # useAuth, useTasks, usePomodoro
│   ├── layouts/         # Responsive sidebar & top bar shell
│   ├── pages/           # Login, Register, Dashboard, Tasks, Focus, Calendar, Analytics, Profile
│   ├── services/        # API client service
│   ├── styles/          # Cozy Productivity theme variables
│   ├── types/           # TypeScript interfaces
│   ├── utils/           # Date helpers & daily quotes
│   ├── App.tsx          # Root application shell
│   └── main.tsx         # React entry point
├── server.ts            # Unified Vite + Express server (port 3000)
└── .env.example         # Environment variable template
```

## Environment Variables

Copy `.env.example` to `.env` and configure:

- `MONGO_URI`: Your MongoDB connection string (for example, `mongodb://127.0.0.1:27017/mytasks` or a MongoDB Atlas URI). If omitted in development/preview, the server automatically starts an embedded MongoDB instance so the application runs immediately.
- `JWT_SECRET` (optional): Secret key used to sign JWT tokens. If omitted, a secure runtime key is generated automatically.

## Installation & Execution

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server (Frontend + Backend on port 3000)**

   ```bash
   npm run dev
   ```

3. **Build for production**

   ```bash
   npm run build
   npm start
   ```

4. **Type-check**

   ```bash
   npm run lint
   ```

## Security Highlights

- Passwords are hashed using `bcryptjs` before saving to MongoDB.
- Every task endpoint verifies the JWT token and filters queries strictly by the authenticated user's `userId`.
- Users cannot read, update, toggle, or delete tasks belonging to another user.
- All inputs are type-checked and validated to guard against invalid payloads and NoSQL operator injection.
