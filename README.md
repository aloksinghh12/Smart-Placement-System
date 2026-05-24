# Smart Placement Management System

A production-oriented MERN placement portal for managing student profiles, resumes, job matching, applications, announcements, interviews, mentorship, feedback, exports, and placement analytics.

## 1. Project Overview

Smart Placement Management System is a role-based campus recruitment platform built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB. It supports student and admin workflows end to end, with secure authentication, resume parsing, job eligibility checks, and dashboard analytics.

## 2. Features

### Authentication
- Student registration and login
- Admin login
- Secure logout
- Forgot password flow placeholder ready for SMTP integration
- JWT access token and refresh token handling through HttpOnly cookies

### Student Features
- Profile management
- Resume upload and resume parsing
- Job matching and eligibility scoring
- Application tracking
- Documents and parsed resume data
- Dashboard analytics
- Placement drive browsing
- Announcements feed
- Interview schedule view
- Mentorship directory
- FAQ / assistant page
- Leaderboard view

### Admin Features
- Admin dashboard
- Create admin users
- Post jobs
- Edit jobs
- Delete jobs
- Create announcements
- Schedule interviews
- Manage placement drives
- View students and applications
- Export PDF reports
- Export Excel reports
- Analytics charts

### Security Features
- Helmet security headers
- CORS allowlist with credentials
- HttpOnly secure cookies
- Access + refresh token rotation
- Password policy enforcement
- bcrypt hashing with 12 salt rounds
- MongoDB injection protection
- XSS sanitization
- HPP protection
- request size limits
- file-type and file-size upload validation
- rate limits for auth, API, and uploads
- centralized error handling
- production stack trace hiding

## 3. Tech Stack

- Frontend: React, Vite, Tailwind CSS, React Router, Axios, Recharts, jsPDF, XLSX
- Backend: Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt, Multer, Nodemailer
- Security: Helmet, express-rate-limit, cookie-parser, express-mongo-sanitize, hpp, compression, xss-clean

## 4. Architecture

- React SPA with protected student and admin routes
- Express API with role-based authorization middleware
- MongoDB persistence through Mongoose models
- Secure cookie session flow with short-lived access tokens and rotating refresh tokens
- Resume parsing and placement matching services

## 5. Folder Structure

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
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── .env.example
└── README.md
```

## 6. Installation

### Backend
```bash
cd backend
npm install
copy .env.example .env
```

Demo data seed:
```bash
cd backend
npm run seed:demo
```

Default admin seed:
```bash
cd backend
npm run seed:admin
```

### Frontend
```bash
cd frontend
npm install
```

### Root workflow
```bash
npm install
npm run dev
```

## 7. Environment Variables

### Backend `.env`
```bash
PORT=5000
NODE_ENV=production
MONGO_URI=mongodb://127.0.0.1:27017/smart_placement
JWT_SECRET=change_me_access_secret
JWT_REFRESH_SECRET=change_me_refresh_secret
FRONTEND_URL=http://localhost:5173
DEFAULT_ADMIN_EMAIL=admin@gmail.com
DEFAULT_ADMIN_PASSWORD=Admin@1234
```

### Frontend `.env`
```bash
VITE_API_URL=http://localhost:5000/api
```

## 8. API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password`
- `GET /api/auth/me`

### User
- `GET /api/user/profile`
- `PUT /api/user/profile`
- `POST /api/user/profile-image`

### Student
- `GET /api/student/profile`
- `PUT /api/student/profile`
- `POST /api/student/upload`
- `POST /api/student/upload-profile-image`
- `GET /api/student/dashboard`
- `GET /api/student/applications`

### Resume
- `POST /api/resume/upload`
- `GET /api/resume/parse`

### Jobs
- `GET /api/jobs`
- `GET /api/jobs/:id`
- `POST /api/jobs`
- `PUT /api/jobs/:id`
- `DELETE /api/jobs/:id`
- `POST /api/jobs/:id/apply`
- `GET /api/jobs/mine`

### Drives
- `GET /api/drives`
- `POST /api/drives`
- `PUT /api/drives/:id`
- `DELETE /api/drives/:id`
- `POST /api/drives/:id/register`

### Announcements
- `GET /api/announcements`
- `POST /api/announcements`

### Interviews
- `GET /api/interview`
- `POST /api/interview`

### Mentors
- `GET /api/mentors`

### Feedback
- `GET /api/feedback`
- `POST /api/feedback`

### Chat
- `GET /api/chat?message=`

### Leaderboard
- `GET /api/leaderboard`

### Admin
- `GET /api/admin/analytics`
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

## 9. Authentication Flow

1. User registers or logs in.
2. Backend validates credentials and password policy.
3. Access token and refresh token are issued as HttpOnly cookies.
4. Access tokens live for 15 minutes.
5. Refresh tokens rotate on refresh and are invalidated on logout.
6. Frontend restores the session by calling `/api/auth/me`.
7. Protected routes block access until a valid user session exists.

## 10. Database Schema

### User
- name, email, password, role
- phone, college, branch, skills
- resumeUrl, parsedSkills, education, projects
- cgpa, documents, backlogs, experience
- refreshTokenHash

### Student
- userId, headline, phone, skills, education
- about, linkedin, github
- resume, profileImage, documents, parsedResume
- matchScore, backlogs

### Company
- name, industry, location, website, description

### Job
- title, company, description, skills, eligibility fields
- location, salary, deadline, matchScore
- eligibleStudents, createdBy metadata

### Application
- student, job, status, matchScore, coverLetter, resumeSnapshot

### PlacementDrive
- companyName, driveDate, eligibilityCriteria, description
- location, registrationLink, status, registeredStudents

### Announcement
- title, description, createdBy

### Interview
- studentId, jobId, date, time, meetingLink, createdByAdmin

### Feedback
- studentId, companyId, rating, comments

### Mentor
- name, company, role, linkedin

## 11. Deployment Steps

### Backend
1. Set production environment variables.
2. Use a hosted MongoDB instance.
3. Set `NODE_ENV=production`.
4. Configure HTTPS and trusted proxy settings on the host.
5. Ensure uploads are writable.
6. Set `FRONTEND_URL` to the deployed frontend URL.

### Frontend
1. Set `VITE_API_URL` to the deployed backend `/api` URL.
2. Run `npm run build`.
3. Deploy the `dist` output to a static host.

### Verification Checklist
- Frontend build succeeds
- Backend starts successfully
- Cookies are set with `HttpOnly`
- API calls include credentials
- Resume upload accepts PDF only
- Profile image upload accepts JPG, JPEG, PNG only
- MongoDB connection works

## 12. Security Features

- Passwords hashed with bcrypt salt rounds 12
- JWT access token expiry: 15 minutes
- Refresh token rotation
- Logout clears stored refresh token hash
- HttpOnly cookies for auth
- XSS sanitization
- NoSQL injection protection
- HPP protection
- CORS allowlist
- Request body size limits
- Upload MIME and extension validation
- Upload file size limit: 5MB
- Centralized error handler hides stack traces in production
- `x-powered-by` disabled

## 13. Screenshots

Add your screenshots here:
- Login page
- Student dashboard
- Jobs page
- Resume upload and parsing view
- Admin dashboard
- Placement leaderboard

## 14. Future Scope

- SMS and email notifications
- Full password reset workflow with tokenized email links
- Interview reminder automation
- AI resume improvement suggestions
- Company-specific hiring stages
- Exportable placement reports by department
- Attendance and drive check-in system

## 15. Contributors

- GitHub Copilot
- Project maintainer / student developer

## 16. License

MIT License

## 17. Explanation

This system digitizes the full campus placement lifecycle. Students can register, upload resumes, view matched jobs, apply to roles, browse drives, and review announcements. Admins can manage companies, jobs, drives, interviews, and analytics from one dashboard. The architecture separates authentication, role-based access, and domain-specific controllers so the code remains extendable and maintainable.

## 18. Workflow Diagram Explanation

1. Student registers and logs in.
2. Cookie-based authentication grants access to protected routes.
3. Student uploads a resume and the parser extracts skills and education.
4. Job matching calculates eligibility and score.
5. Student applies to jobs and registers for drives.
6. Admin posts jobs, announcements, and interviews.
7. Leaderboard and analytics summarize placement activity.

## 19. Running Locally

### Development
```bash
npm run dev
```

Frontend:
- http://localhost:5173

Backend:
- http://localhost:5000

## 20. Notes

- The backend falls back to an in-memory MongoDB instance if Atlas is unavailable.
- The app uses secure cookies instead of exposing JWTs in localStorage.
- The demo seeder creates 10 students, 5 companies, 15 jobs, 5 placement drives, and sample applications.
