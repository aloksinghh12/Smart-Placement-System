# Smart Placement Management System

A full-stack B.Tech final-year project for managing student placement workflows, company onboarding, job postings, applications, and admin analytics.

## Tech Stack

- Frontend: React.js, Vite, Tailwind CSS, React Router, Axios, Recharts
- Backend: Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt, Multer

## Folder Structure

```text
Smart-Placement-System/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
└── README.md
```

## MongoDB Schemas

- User: authentication account and role
- Student: profile, skills, education, resume
- Company: company details
- Job: company-wise job postings
- Application: job application and status tracking

## REST API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Student

- `GET /api/student/profile`
- `PUT /api/student/profile`
- `POST /api/student/upload`
- `GET /api/student/dashboard`
- `GET /api/student/applications`

### Jobs

- `GET /api/jobs`
- `GET /api/jobs/:id`
- `POST /api/jobs/:id/apply`
- `GET /api/jobs/mine`

### Admin

- `GET /api/admin/analytics`
- `GET /api/admin/companies`
- `POST /api/admin/company`
- `POST /api/admin/job`
- `GET /api/admin/students`
- `GET /api/admin/applications`
- `PUT /api/admin/status/:id`

## Authentication Flow

1. Student registers using name, email, and password.
2. Password is hashed with bcrypt before storage.
3. Login returns a signed JWT token.
4. Frontend stores token and user profile in localStorage.
5. Protected routes read the token and block unauthorized access.

## Project Workflow

1. Student registers and completes the profile.
2. Student uploads a resume and adds skills and education.
3. Student browses jobs, filters them, and applies.
4. Application status is tracked from the student dashboard.
5. Admin adds companies, posts jobs, reviews applicants, and updates statuses.
6. Admin dashboard shows analytics and placement insights.

## Installation Steps

### 1. Backend

```bash
cd backend
npm install
copy .env.example .env
```

Update `.env` with your MongoDB URI and JWT secret.

### 2. Frontend

```bash
cd frontend
npm install
```

## Commands to Run the Project

### Start backend

```bash
cd backend
npm run dev
```

### Start frontend

```bash
cd frontend
npm run dev
```

## Deployment Steps

### Backend deployment

1. Push backend code to GitHub.
2. Deploy on Render, Railway, or similar Node host.
3. Set environment variables: `MONGO_URI`, `JWT_SECRET`, `PORT`.
4. Ensure the uploads folder is writable.

### Frontend deployment

1. Set `VITE_API_URL` to the deployed backend API URL.
2. Build the frontend with `npm run build`.
3. Deploy on Vercel, Netlify, or similar static host.

### MongoDB deployment

1. Use MongoDB Atlas.
2. Whitelist the deployment server IP or allow access from all networks.
3. Paste the Atlas connection string into `MONGO_URI`.

## Viva Questions with Answers

1. **What is the main purpose of this project?**
   It digitizes the placement process for students and administrators.

2. **Why did you use JWT?**
   JWT allows secure stateless authentication for protected routes.

3. **How are passwords stored?**
   Passwords are hashed with bcrypt before saving in MongoDB.

4. **Why did you choose MongoDB?**
   The data model is flexible and suited for student profiles, jobs, and applications.

5. **How does resume upload work?**
   Multer handles file uploads and stores the resume in the backend uploads folder.

6. **How is access control implemented?**
   Middleware checks both JWT authentication and user role.

7. **What does the admin dashboard show?**
   It shows totals, application analytics, company management, job posting forms, and student data.

8. **How is job search handled?**
   Jobs can be filtered by search text, skill, and location.

9. **How is application status tracked?**
   Each application record stores a status such as Pending, Interview, or Selected.

10. **What makes this project final-year worthy?**
    It combines authentication, CRUD, file handling, dashboards, analytics, and role-based access in one end-to-end system.

## Notes

- Admin accounts should be inserted manually in MongoDB or seeded separately.
- Resume uploads accept PDF and Word files.
- The frontend expects the backend API at `http://localhost:5000/api` by default.
# Smart-Placement-System
