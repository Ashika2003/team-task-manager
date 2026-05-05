# Team Task Manager - Full Stack Assignment

A full-stack web app where users can create projects, assign tasks, and track progress with role-based access control.

## Live URL
Add your Railway/Vercel live URL here after deployment.

## GitHub Repo
Add your GitHub repo URL here.

## Tech Stack

- Backend: Django, Django REST Framework
- Auth: JWT using Simple JWT
- Database: PostgreSQL for Railway, SQLite for local dev
- Frontend: React + Vite
- Deployment: Railway

## Features

- Signup/Login
- Admin and Member roles
- Admin can create/update/delete projects
- Admin can add members to projects
- Admin can create and assign tasks
- Member can view assigned projects/tasks
- Member can update assigned task status
- Dashboard with task count, status count, overdue tasks, high priority tasks
- Proper validations and model relationships

## Demo Credentials

After running seed command:

```txt
Admin:
email: admin@example.com
password: admin123

Member:
email: member@example.com
password: member123
```

## Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate  # Mac/Linux
pip install -r requirements.txt
copy .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

Backend runs on:

```txt
http://localhost:8000
```

## Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend runs on:

```txt
http://localhost:5173
```

## API Endpoints

### Auth

```txt
POST /api/auth/signup/
POST /api/auth/login/
GET  /api/auth/profile/
GET  /api/auth/users/
```

### Projects

```txt
GET    /api/projects/
POST   /api/projects/
GET    /api/projects/{id}/
PUT    /api/projects/{id}/
PATCH  /api/projects/{id}/
DELETE /api/projects/{id}/
POST   /api/projects/{id}/add-member/
```

### Tasks

```txt
GET    /api/tasks/
POST   /api/tasks/
GET    /api/tasks/{id}/
PUT    /api/tasks/{id}/
PATCH  /api/tasks/{id}/
DELETE /api/tasks/{id}/
PATCH  /api/tasks/{id}/status/
```

### Dashboard

```txt
GET /api/dashboard/
```

## Railway Backend Deployment

1. Push the project to GitHub.
2. Create a new Railway project.
3. Add PostgreSQL service.
4. Add backend service from GitHub repo.
5. Set root directory as `backend`.
6. Add environment variables:

```env
SECRET_KEY=your-production-secret-key
DEBUG=False
DATABASE_URL=your-railway-postgres-url
ALLOWED_HOSTS=your-backend-name.up.railway.app
CORS_ALLOWED_ORIGINS=https://your-frontend-url
CSRF_TRUSTED_ORIGINS=https://your-frontend-url
```

7. Run these commands in Railway shell or locally against Railway DB:

```bash
python manage.py migrate
python manage.py seed_demo
python manage.py collectstatic --noinput
```

Railway will run the app using the `Procfile`:

```txt
web: gunicorn teamtaskmanager.wsgi --log-file -
```

## Frontend Deployment

You can deploy frontend on Railway or Vercel.

Set environment variable:

```env
VITE_API_BASE_URL=https://your-backend-name.up.railway.app/api
```

Build command:

```bash
npm run build
```

Start/preview command:

```bash
npm run preview
```

## Demo Video Flow

1. Login as Admin.
2. Show dashboard.
3. Create a project.
4. Add/select members.
5. Create a task and assign it to member.
6. Login as Member.
7. Show assigned task.
8. Update task status.
9. Show dashboard changes.
10. Show deployed app and GitHub repo.
