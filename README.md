# Smart Placement Management System

Smart Placement Management System is a production-oriented MERN platform for campus placement operations. It supports students, admins, recruiters, placement drives, interviews, job applications, saved jobs, audit logging, realtime notifications, dark mode, and offline-ready PWA support.

## Quick Deploy

If you are pushing this project to GitHub and deploying on Vercel, use these production values:

### Backend Vercel env vars

```bash
MONGO_URI=mongodb+srv://<username>:<password>@smart-placement-system.wk1bygk.mongodb.net/smart_placement?retryWrites=true&w=majority&appName=smart-placement-system
JWT_SECRET=<production-access-secret>
JWT_REFRESH_SECRET=<production-refresh-secret>
NODE_ENV=production
FRONTEND_URL=https://smart-placement-system-umber.vercel.app
```

### Frontend Vercel env vars

```bash
VITE_API_URL=https://smart-placement-backend.vercel.app/api
```

### Required deployment files

- Keep [frontend/vercel.json](frontend/vercel.json) so `/login` and `/register` work with React Router.
- Keep [backend/vercel.json](backend/vercel.json) pointed at `server.js`.
- Redeploy backend first, then frontend, after any env change.

## Overview

The application is split into a React/Vite frontend and an Express/MongoDB backend. Authentication uses JWT access and refresh tokens with secure cookies, and role-based routing keeps student and admin workflows separated while sharing the same database.

## Brand System

- Primary Royal Blue: `#1A365D`
- Accent Gold: `#C09230`
- Background Light: `#F8FAFC`
- Background Dark: `#0F172A`
- Cards Light: `#FFFFFF`
- Cards Dark: `#1E293B`
- Text Light: `#0F172A`
- Text Dark: `#F8FAFC`

The UI uses Inter with a consistent hierarchy, persisted light/dark mode, and shared glass-style cards, buttons, and inputs so the experience stays readable across desktop, tablet, and mobile.

## Features

### Authentication Flow

- Students and admins sign in with JWT access and refresh tokens.
- Access tokens are stored in the browser with a remember-me option; refresh cookies keep sessions aligned on localhost and deployed environments.
- Failed login attempts are tracked by IP + email combination and reset automatically after a successful login.

### Password Policy

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

### Validation Rules

- Full name, email, password, college name, branch, and skills are required for registration.
- Optional fields include phone and profile image.
- Invalid email addresses and weak passwords are rejected before submission and again on the backend.

### Security Updates

- Auth attempts are rate-limited at 10 requests per 15 minutes per IP + email pair.
- API requests are capped at 100 requests per 15 minutes.
- Upload requests are capped at 10 requests per 15 minutes.
- Failed login counters reset after a successful login.
- Passwords are validated on both the frontend and backend.

### Student Features

- Register and log in securely
- Browse and apply for jobs
- Save and remove saved jobs
- Track placement progress milestones
- View placement drives and announcements
- View interviews and submit interview feedback
- Open the placement calendar for upcoming drive dates
- Review interview preparation guidance, common questions, and HR tips
- Manage profile, resume, skills, and education
- Receive realtime notifications for jobs, interviews, shortlists, and drives

### Admin Features

- Admin dashboard with analytics
- Create, update, and delete jobs
- Create and manage placement drives
- Post announcements
- Schedule interviews
- Review applications and update status
- View audit logs and activity history
- Monitor active users, API health, DB status, uploads, and recent errors
- Review interview feedback analytics

### Platform Features

- Dark mode with persisted theme
- Brand-aligned color tokens and shared surface styles
- PWA install support with service worker and manifest
- Responsive layout for mobile and desktop
- Accessibility-friendly forms, labels, and ARIA support
- Rate limiting, sanitization, secure cookies, and protected routes

## Architecture

- **Frontend**: React 19, Vite, React Router, Axios, Recharts, jsPDF, XLSX, Socket.IO client
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT, bcrypt, Socket.IO, Multer, Nodemailer
- **Security**: Helmet, CORS allowlist, cookie-based sessions, rate limiting, Mongo sanitization, HPP protection, XSS sanitization
- **Realtime**: Socket.IO broadcasts job, interview, shortlist, and drive alerts to active clients
- **Audit**: Activity schema records login, job, profile, and application status changes

## Folder Structure

```text
Smart-Placement-System/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── utils/
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── pwa/
│   │   ├── services/
│   │   └── App.jsx
│   └── vite.config.js
├── scripts/
└── README.md
```

## Setup

### 1. Install dependencies

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure backend environment

Create `backend/.env` with:

```bash
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/smart_placement
JWT_SECRET=change_me_access_secret
JWT_REFRESH_SECRET=change_me_refresh_secret
FRONTEND_URL=http://localhost:5173
DEFAULT_ADMIN_EMAIL=admin@gmail.com
DEFAULT_ADMIN_PASSWORD=Admin@1234
```

For deployment, also set:

```bash
MONGO_URI=mongodb+srv://<username>:<password>@smart-placement-system.wk1bygk.mongodb.net/smart_placement?retryWrites=true&w=majority&appName=smart-placement-system
JWT_SECRET=<production-access-secret>
JWT_REFRESH_SECRET=<production-refresh-secret>
NODE_ENV=production
FRONTEND_URL=https://smart-placement-system-umber.vercel.app
```

### 3. Configure frontend environment

Create `frontend/.env` with:

```bash
VITE_API_URL=http://localhost:5000/api
```

For production, set:

```bash
VITE_API_URL=https://smart-placement-backend.vercel.app/api
```

### 4. Run locally

```bash
npm run dev
```

The root dev script runs the backend and frontend together.

## API Routes

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password`
- `GET /api/auth/me`

### Jobs

- `GET /api/jobs`
- `GET /api/jobs/:id`
- `POST /api/jobs`
- `PUT /api/jobs/:id`
- `DELETE /api/jobs/:id`
- `POST /api/jobs/:id/apply`
- `GET /api/jobs/mine`
- `GET /api/jobs/saved`
- `POST /api/jobs/:id/save`
- `DELETE /api/jobs/:id/save`

### Drives

- `GET /api/drives`
- `POST /api/drives`
- `PUT /api/drives/:id`
- `DELETE /api/drives/:id`
- `POST /api/drives/:id/register`

### Profile and Student

- `GET /api/student/profile`
- `PUT /api/student/profile`
- `GET /api/student/dashboard`
- `GET /api/student/applications`
- `GET /api/user/profile`
- `PUT /api/user/profile`
- `POST /api/user/profile-image`

### Feedback

- `GET /api/feedback`
- `POST /api/feedback`
- `POST /api/feedback/interview`
- `GET /api/feedback/analytics`

### Interviews

- `GET /api/interview`
- `POST /api/interview`

### Admin

- `GET /api/admin/analytics`
- `GET /api/admin/monitoring`
- `GET /api/admin/activity`
- `GET /api/admin/students`
- `GET /api/admin/companies`
- `POST /api/admin/company`
- `POST /api/admin/job`
- `PUT /api/admin/job/:id`
- `DELETE /api/admin/job/:id`
- `POST /api/admin/create-admin`
- `GET /api/admin/applications`
- `PUT /api/admin/status/:id`
- `PUT /api/admin/application-status/:id`

## Security

- JWT access tokens and refresh tokens
- HttpOnly cookies with production-safe cross-site settings
- Role-based authorization for student and admin routes
- Rate limiting for auth, API, and file uploads
- Helmet, CORS allowlist, hpp, mongo sanitization, and xss-clean
- Upload validation for resume and profile image workflows
- Protected frontend routes with session restoration

## Screenshots

Add screenshots here when preparing the final project report:

- Login screen
- Student dashboard
- Jobs and saved jobs
- Placement progress tracker
- Placement calendar
- Interview preparation guide
- Interview feedback form
- Admin dashboard and monitoring

## Deployment

### Frontend on Vercel

1. Set `VITE_API_URL=https://smart-placement-backend.vercel.app/api`.
2. Deploy the `frontend` folder.
3. Keep `frontend/vercel.json` with the SPA rewrite so routes like `/login` and `/register` work.

### Backend

1. Provide `MONGO_URI`, `JWT_SECRET`, and `JWT_REFRESH_SECRET`.
2. Set `FRONTEND_URL=https://smart-placement-system-umber.vercel.app`.
3. Keep `NODE_ENV=production` so cookies are set correctly.
4. Ensure MongoDB Atlas Network Access allows Vercel by keeping `0.0.0.0/0` enabled during deployment testing.

### Final Production URLs

- Frontend: https://smart-placement-system-umber.vercel.app
- Login page: https://smart-placement-system-umber.vercel.app/login
- Register page: https://smart-placement-system-umber.vercel.app/register
- Backend API: https://smart-placement-backend.vercel.app/api

### Stability Checklist

1. Do not change the deployed frontend/backend URLs unless you redeploy both sides.
2. Do not remove the frontend SPA rewrite in `frontend/vercel.json`.
3. Keep the MongoDB Atlas user password in sync with `MONGO_URI`.
4. Redeploy backend first, then frontend, after any env change.
5. If registration fails again, check Vercel backend logs before changing code.

## Viva Explanation

If asked in a viva, explain the system as:

1. A MERN-based placement platform with separate student and admin flows.
2. Authentication is handled by JWT sessions with refresh-token rotation.
3. The backend stores normalized data in MongoDB and uses Mongoose schemas.
4. Realtime notifications are pushed through Socket.IO.
5. Audit logs and monitoring help admins track system activity and health.
6. The frontend is a responsive SPA with protected routes, persisted theme, and PWA support.

## Future Scope

- Recruiter-specific portal
- Email/SMS notification integration
- Advanced search and recommendation ranking
- Exportable audit reports
- Offline-first job browsing enhancements
- Push notifications for mobile installs
- Graph-based placement analytics and forecasting
