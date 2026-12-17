# To-Do API with JWT Route Protection

A small full-stack starter project demonstrating the five implementation steps in the SkillPilots task.

## Requirements
- Node.js 18+
- npm

## Project structure
- `backend/` — Express API, JWT login, verification middleware, protected CRUD routes
- `frontend/` — React + Vite app that stores the login token and sends it with API requests

## 1. Start the backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
The API runs at `http://localhost:5000`.

Demo login:
- Email: `student@example.com`
- Password: `password123`

Change `JWT_SECRET` and demo credentials in `.env` before using this outside a local demonstration.

## 2. Start the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (normally `http://localhost:5173`).

## API endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Validate demo credentials and return a JWT |
| GET | `/api/todos` | Protected | List the signed-in user's to-dos |
| POST | `/api/todos` | Protected | Create a to-do |
| PUT | `/api/todos/:id` | Protected | Update a to-do |
| DELETE | `/api/todos/:id` | Protected | Delete a to-do |

For protected endpoints, send:
```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## How the task steps are implemented
1. `backend/package.json` includes `jsonwebtoken`.
2. `backend/middleware/authMiddleware.js` verifies the bearer token.
3. `backend/routes/todoRoutes.js` applies the middleware to all CRUD routes.
4. `frontend/src/App.jsx` stores the returned token after successful login.
5. `frontend/src/App.jsx` sends the token in the `Authorization` header for API calls.

## Notes
- To-dos are kept in memory for this learning demo and reset when the backend restarts.
- Login credentials are demo credentials configured through environment variables.
- This is an educational starter, not a production authentication system. A production app should use a database, password hashing, validation, HTTPS, rate limiting, secure token lifecycle/refresh handling, and appropriate CORS settings.
