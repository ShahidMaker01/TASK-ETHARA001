# TaskFlow — Team Task Manager

A full-stack web app for managing team projects and tasks with role-based access control (Admin/Member).

## Tech Stack

- **Frontend**: React + React Router + Axios + CSS
- **Backend**: Node.js + Express
- **Database**: MySQL
- **Auth**: JWT (JSON Web Tokens)
- **Deployment**: Railway (backend) + Vercel (frontend)

---

## Features

- Signup/Login with JWT authentication
- Role-based access: **Admin** and **Member**
- Admin: Create projects, assign members, create/edit/delete tasks
- Member: View assigned tasks, update task status
- Dashboard with live stats (total, done, in-progress, overdue)
- Filter tasks by status, priority, and project
- Overdue task highlighting
- Progress bar per project

---

## Local Setup

### 1. Database Setup

```bash
# Log into MySQL and run:
mysql -u root -p < backend/config/schema.sql
```

### 2. Backend

```bash
cd backend
npm install

# Copy env file and fill in your values
cp .env.example .env

npm run dev   # runs on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm start     # runs on http://localhost:3000
```

---

## API Endpoints

| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /api/auth/signup | Public | Register user |
| POST | /api/auth/login | Public | Login |
| GET | /api/auth/me | Auth | Get current user |
| GET | /api/projects | Auth | List projects |
| POST | /api/projects | Admin | Create project |
| POST | /api/projects/:id/members | Admin | Add member |
| DELETE | /api/projects/:id | Admin | Delete project |
| GET | /api/tasks | Auth | List tasks |
| GET | /api/tasks/dashboard | Auth | Get dashboard stats |
| POST | /api/tasks | Admin | Create task |
| PUT | /api/tasks/:id | Auth | Update task |
| DELETE | /api/tasks/:id | Admin | Delete task |
| GET | /api/users | Admin | List all users |

---

## Deployment

### Backend → Railway

1. Push code to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your `backend` folder
4. Add environment variables:
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (use Railway MySQL plugin)
   - `JWT_SECRET` (any long random string)
   - `PORT` = 5000
5. Railway gives you a live URL

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project → Import GitHub repo
2. Set root directory to `frontend`
3. Add environment variable:
   - `REACT_APP_API_URL` = your Railway backend URL (e.g. `https://your-app.railway.app/api`)
4. Deploy

---

## Environment Variables

### Backend `.env`

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=task_manager
JWT_SECRET=some_long_random_secret
```

### Frontend `.env`

```
REACT_APP_API_URL=https://your-backend.railway.app/api
```

---

## Project Structure

```
team-task-manager/
├── backend/
│   ├── config/
│   │   ├── db.js          # MySQL connection pool
│   │   └── schema.sql     # Database tables
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── taskController.js
│   │   └── userController.js
│   ├── middleware/
│   │   └── auth.js        # JWT + role middleware
│   ├── routes/
│   │   ├── auth.js
│   │   ├── projects.js
│   │   ├── tasks.js
│   │   └── users.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── public/index.html
    └── src/
        ├── api/axios.js        # Axios instance with JWT
        ├── context/AuthContext.js
        ├── components/Layout.js
        ├── pages/
        │   ├── Login.js
        │   ├── Signup.js
        │   ├── Dashboard.js
        │   ├── Projects.js
        │   └── Tasks.js
        ├── App.js
        ├── App.css
        └── index.js
```
