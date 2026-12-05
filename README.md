# ApplyTrack – Job & Internship Application Tracker

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built to help students, freshers, and job seekers organize, track, and manage their job and internship applications along with upcoming interviews.

---

## Project Purpose

Job hunting often involves tracking dozens of applications across multiple portals, statuses, and interview rounds. **ApplyTrack** provides a centralized, authenticated workspace where each user can securely record applications, monitor progress from `Applied` to `Selected` or `Rejected`, view real-time status statistics, and schedule upcoming interviews in chronological order.

---

## Features

- **User Registration and Login:** Account creation and sign-in with client-side and server-side input validation and password visibility toggles.
- **JWT Authentication & Security:** Passwords hashed using `bcryptjs`, stateless Bearer JWT authentication, protected frontend/backend routes, and strict per-user data isolation in MongoDB.
- **Job Application CRUD:** Add, view, edit, and delete job or internship applications (company name, job title, job type, location, application date, status, and notes).
- **Application Status Tracking:** Track applications across `Applied`, `Shortlisted`, `Interview`, `Selected`, and `Rejected` with color-coded status badges.
- **Search and Filtering:** Search applications by company name or job title and filter by application status.
- **Dashboard Statistics:** Real-time total and per-status application counts computed via MongoDB aggregation.
- **Interview Scheduling and Management:** Schedule, edit, and delete interviews (`Online`, `Phone`, `In-person`) linked to owned applications, with cascade cleanup when an application is deleted.
- **Upcoming Interviews:** Chronologically ordered upcoming interviews section on the dashboard showing date, time, mode, and meeting links or locations.
- **Responsive Design:** Clean desktop, tablet, and mobile layouts with loading, empty, success, and error states.

---

## Technologies Used

- **Frontend:** React 19 (Vite), React Router DOM, JavaScript (ES6+), HTML5, CSS3
- **Backend:** Node.js, Express.js (REST API)
- **Database:** MongoDB Atlas, Mongoose
- **Authentication & Security:** `bcryptjs`, `jsonwebtoken` (JWT), `cors`, `dotenv`
- **Tooling:** Git, `oxlint`, `nodemon`

---

## Project Folder Structure

```text
Applytracker/
├── backend/
│   ├── config/
│   │   └── db.js                      # MongoDB Atlas connection via Mongoose
│   ├── controllers/
│   │   ├── applicationController.js   # Application CRUD, search & filter logic
│   │   ├── authController.js          # Registration, login, and profile handlers
│   │   ├── dashboardController.js     # MongoDB aggregation for dashboard stats
│   │   └── interviewController.js     # Interview CRUD & chronological sorting
│   ├── middleware/
│   │   └── authMiddleware.js          # Bearer JWT verification & req.userId injection
│   ├── models/
│   │   ├── Application.js             # Application Mongoose schema
│   │   ├── Interview.js               # Interview Mongoose schema
│   │   └── User.js                    # User schema with bcrypt pre-save hook
│   ├── routes/
│   │   ├── applicationRoutes.js       # /api/applications routes
│   │   ├── authRoutes.js              # /api/auth routes
│   │   ├── dashboardRoutes.js         # /api/dashboard routes
│   │   └── interviewRoutes.js         # /api/interviews routes
│   ├── .env.example                   # Sample backend environment variables
│   ├── package.json
│   └── server.js                      # Express app setup, CORS, routes, error handlers
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationForm.jsx
│   │   │   ├── ApplicationList.jsx
│   │   │   ├── ConfirmDeleteModal.jsx
│   │   │   ├── InterviewForm.jsx
│   │   │   ├── InterviewList.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── PasswordInput.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── PublicRoute.jsx
│   │   │   ├── StatCards.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── UpcomingInterviewsCard.jsx
│   │   ├── constants/
│   │   │   ├── applicationOptions.js
│   │   │   └── interviewOptions.js
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── authContextValue.js
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   └── api.js                 # Reusable HTTP client & API helpers
│   │   ├── utils/
│   │   │   └── dateFormat.js          # UTC-safe date/time & URL helpers
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example                   # Sample frontend environment variables
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Prerequisites

Before running ApplyTrack locally, ensure you have:

- **Node.js** (v18+ recommended; tested on `v24.21.0`)
- **npm** (included with Node.js; on Windows PowerShell where `npm.ps1` is blocked by execution policy, use `npm.cmd`)
- **Git**
- **MongoDB Atlas** account (free tier cluster with a database user and Network Access configured)

---

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-github-repository-url>
cd Applytracker
```

### 2. Install Dependencies

Backend:
```powershell
cd backend
npm.cmd install
```

Frontend:
```powershell
cd frontend
npm.cmd install
```

---

## Environment Configuration

Never commit `.env` files containing real credentials or secrets. Both `backend/` and `frontend/` include `.env.example` templates.

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and replace the placeholder values with your own configuration:

```powershell
cd backend
copy .env.example .env
```

| Variable | Description | Example / Placeholder |
| :--- | :--- | :--- |
| `PORT` | Port where the Express server listens | `5000` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS (comma-separated for multiple) | `http://localhost:5173` |
| `MONGO_URI` | Your MongoDB Atlas connection string | `your_mongodb_atlas_connection_string` |
| `JWT_SECRET` | Secret string used to sign and verify JWT tokens | `your_jwt_secret_key` |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```powershell
cd frontend
copy .env.example .env
```

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL of the backend REST API | `http://localhost:5000/api` |

---

## Running the Application Locally

Run the backend and frontend in **two separate terminals**:

### Terminal 1 – Backend Server

```powershell
cd backend
npm.cmd run dev
```

- Express starts on `http://localhost:5000` (after connecting to MongoDB Atlas).
- Verify server & database status at `http://localhost:5000/api/health`.

### Terminal 2 – Frontend Development Server

```powershell
cd frontend
npm.cmd run dev
```

- Vite serves the React app at `http://localhost:5173`.

---

## Production Build Instructions

To lint and build the frontend production bundle:

```powershell
cd frontend
npm.cmd run lint
npm.cmd run build
```

- Output is generated in `frontend/dist/`.
- Preview the production build locally with `npm.cmd run preview`.

To run the backend in standard Node mode (without `nodemon`):

```powershell
cd backend
npm.cmd start
```

---

## API Endpoint Documentation

All protected routes require an `Authorization: Bearer <token>` header.

### Health Check

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns server status and MongoDB connection state |

### Authentication

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`) and return JWT |
| `GET` | `/api/auth/me` | Private | Return currently authenticated user profile |

### Job Applications

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/applications` | Private | Create a new application (`companyName`, `jobTitle`, `jobType`, `location`, `applicationDate`, `status`, `notes`) |
| `GET` | `/api/applications` | Private | Get user's applications (supports `?search=...` and `?status=...`) |
| `GET` | `/api/applications/:id` | Private | Get a single application owned by the authenticated user |
| `PUT` | `/api/applications/:id` | Private | Update an application owned by the authenticated user |
| `DELETE` | `/api/applications/:id` | Private | Delete an application and its linked interviews |

### Dashboard Statistics

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Private | Get `totalApplications`, `applied`, `shortlisted`, `interview`, `selected`, and `rejected` counts for the authenticated user |

### Interviews

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/interviews` | Private | Schedule an interview (`application`, `interviewDate`, `interviewTime`, `interviewMode`, `meetingLinkOrLocation`, `notes`) |
| `GET` | `/api/interviews` | Private | Get user's interviews sorted chronologically (supports `?upcoming=true`) |
| `GET` | `/api/interviews/:id` | Private | Get a single interview owned by the authenticated user |
| `PUT` | `/api/interviews/:id` | Private | Update an interview owned by the authenticated user |
| `DELETE` | `/api/interviews/:id` | Private | Delete an interview owned by the authenticated user |

---

## Screenshots

> Add screenshots of your running application in a `screenshots/` folder and update the image paths below before submitting:

- **Login & Registration:** `<!-- ![Login Page](screenshots/login.png) -->`
- **Dashboard & Statistics:** `<!-- ![Dashboard](screenshots/dashboard.png) -->`
- **Add / Edit Application:** `<!-- ![Application Form](screenshots/application-form.png) -->`
- **Interview Schedule & Upcoming Interviews:** `<!-- ![Interviews](screenshots/interviews.png) -->`

---

## GitHub Repository

- **Repository URL:** `<Add your GitHub repository URL here>`
