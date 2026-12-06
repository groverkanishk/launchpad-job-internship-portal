# Launchpad — Job & Internship Portal

A full-stack job and internship portal built as a capstone project. It supports three account roles—Candidate, Recruiter and Admin—and includes authentication, company profiles, job listings, PDF resume uploads, applications, recruiter review, status notifications and an admin overview.

> **Project scope:** This is a demonstrable academic application, not a production recruitment service. Use fictional/demo data only. Never upload real identity documents or sensitive personal information.

## Application Preview

### Homepage
![Launchpad Homepage](docs/screenshots/homepage.png)

### Candidate Dashboard
![Candidate Dashboard](docs/screenshots/candidate-dashboard.png)

### Recruiter Dashboard
![Recruiter Dashboard](docs/screenshots/recruiter-dashboard.png)

### Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Job Reports Management
![Job Reports](docs/screenshots/job-reports.png)

## 1. Features

### Candidate
- Register, sign in and manage a candidate profile.
- Add education, skills, location, phone number and a short bio.
- Upload a PDF resume (maximum 5 MB).
- Browse open jobs and internships; search by keyword and filter by location, skills, job type, experience level and workplace.
- Apply with an optional cover note. The uploaded resume is attached automatically.
- Report a suspicious or misleading job listing for admin review. A candidate can submit one report per listing.
- Duplicate applications are prevented.
- Track applications and statuses: Applied, Shortlisted, Interview and Rejected.
- Receive in-app notifications when an application status changes.

### Recruiter
- Register as a recruiter and create/edit a company profile.
- Publish job and internship listings with location, workplace, experience, salary/stipend, skills, eligibility and deadline.
- View applicants for owned listings and open their submitted PDF resume.
- Change application status. The candidate receives an in-app notification.
- Save private recruiter notes on each application. These notes are not returned in the candidate application-history API.
- Delete a listing (and its applications).

### Admin
- View an overview of users, candidates, recruiters, jobs and applications.
- Search/filter user accounts and review job listings.
- Enable or disable candidate/recruiter accounts.
- Manage company profiles by enabling or disabling a company. Disabling a company closes its open listings.
- Review candidate-submitted job reports, dismiss a report, mark it reviewed, or close the reported listing.

### Shared technical features
- React responsive frontend and Express REST API.
- MongoDB persistence using Mongoose models.
- JWT authentication and bcrypt password hashing.
- Backend role authorization and ownership checks.
- Form validation, API error responses, rate-limited auth endpoints and PDF-only resume uploads.

## 2. Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Axios, Lucide icons, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Authentication | JWT + bcrypt |
| File upload | Multer (PDF only, max 5 MB) |
| Tools | Git, GitHub, VS Code, Postman |

## 3. How this follows your class code

The project is based on the `Fullstack/` example in your `BCA-Sec-A-main` ZIP. It uses the same core stack and familiar patterns:

| Your class example | This project |
|---|---|
| `Backend/server.js` with Express | `server/server.js` |
| `database/mongodb.js` | `server/database/mongodb.js` |
| `model/userModel.js` | `server/model/User.js` (plus Job, Company, Application and Notification models) |
| `controller/user.js` | `server/controller/authController.js` and other feature controllers |
| `routes/userRouter.js` | Files in `server/routes/` |
| `middleware/auth.js` | `server/middleware/auth.js` |
| React pages using `useState`, `useNavigate` and Axios | `client/src/pages/` |
| `BrowserRouter`, `Routes` and `ProtectedRoute` | `client/src/App.jsx` and `client/src/components/ProtectedRoute.jsx` |

The portal also uses the same `bcrypt`, `jsonwebtoken`, Mongoose, Express, React, Vite, React Router and Axios concepts. The class exercise uses Student/Teacher roles; this portal uses Candidate/Recruiter/Admin because those are the roles required by the job portal. The `api.js` file is a small shared Axios setup so the token does not need to be added manually to every request.

There are a few deliberate safety improvements over classroom demo code: the JWT secret and MongoDB URL are read from `.env`, password fields are excluded from normal user responses, public signup cannot create an Admin, and the backend checks roles and record ownership. Keep these protections in place.

## 4. Requirements

- Node.js 20 or newer recommended
- npm
- MongoDB local installation or a MongoDB Atlas connection string
- VS Code or another code editor

Check your installed versions:

```bash
node --version
npm --version
```

## 5. Run locally

Open a terminal in the project root (`job-internship-portal`).

### Step A — Install dependencies

```bash
npm run install:all
```

### Step B — Configure the backend

Copy `server/.env.example` to `server/.env` and set your database connection and a private JWT secret.

Example local MongoDB configuration:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/job_portal
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Make sure the database user's password is inserted correctly and your current IP is allowed in Atlas Network Access.

### Step C — Configure the frontend

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### Step D — Seed demo accounts and sample jobs

Make sure MongoDB is running and your backend environment file is configured. Run:

```bash
npm run seed:demo --prefix server
```

This creates demo accounts, a sample company and three sample listings. Running it again updates the demo account passwords and ensures the sample jobs are present.

### Step E — Start the application

From the project root:

```bash
npm run dev
```

Open the frontend at **http://localhost:5173**. The API health endpoint is **http://localhost:5000/api/health**.

You can also start the applications in separate terminals:

```bash
npm run dev --prefix server
npm run dev --prefix client
```

## 6. Demo accounts

All demo accounts use this password:

```text
Demo@12345
```

| Role | Email |
|---|---|
| Admin | `admin@jobportal.demo` |
| Recruiter | `recruiter@jobportal.demo` |
| Candidate | `candidate@jobportal.demo` |

The demo candidate starts without a resume. Upload a PDF through the candidate profile before applying to a job; the application workflow checks that a resume is present.

**Important:** Demo credentials are for local evaluation only. Change or remove them before deploying a public instance.

## 7. Main user journey for the live demonstration

1. Sign in as the recruiter and open the Recruiter Dashboard.
2. Review the seeded company profile and sample job listings.
3. Open a listing's applicants panel to demonstrate recruiter-side application management (after a candidate applies).
4. Sign out and sign in as the candidate.
5. Open Profile, upload a PDF resume and save candidate details.
6. Browse opportunities, open a listing and apply with an optional cover note.
7. Sign back in as the recruiter, view the new application, open the PDF resume and change its status to Shortlisted or Interview.
8. Sign back in as the candidate and open Notifications / My Applications to show the status update.
9. Sign in as Admin to demonstrate the platform overview, account controls, company management and reported-listing review.
10. For a moderation demo, sign in as a candidate, report a job, then sign in as Admin to review the report and optionally close the listing.
11. For a recruiter workflow demo, add a private note to an applicant and confirm that it is not shown in the candidate application-history response.

## 8. Project structure

```text
job-internship-portal/
├── client/
│   ├── src/
│   │   ├── components/       # Navbar, protected routes, job cards, stat cards
│   │   ├── context/          # Authentication context
│   │   ├── pages/            # Home, jobs, dashboards, profile, auth, notifications
│   │   ├── api.js            # Axios client and API helpers
│   │   ├── App.jsx
│   │   └── styles.css
│   └── .env.example
├── server/
│   ├── controller/           # API/business logic (like class controller/)
│   ├── database/             # MongoDB connection (like class database/)
│   ├── middleware/           # JWT role checks, upload and error handling
│   ├── model/                # Mongoose data models (User, Job, Company, Application, Notification, JobReport)
│   ├── routes/               # REST API route definitions, including candidate reports
│   ├── scripts/              # Demo data seeder
│   ├── server.js
│   ├── utils.js              # Shared error and pagination helpers
│   ├── uploads/              # Uploaded PDF resumes (local demo)
│   └── .env.example
├── docs/
│   ├── API_ENDPOINTS.md
│   ├── CLASS_REFERENCE_GUIDE.md
│   ├── UPGRADE_NOTES.md
│   └── Launchpad.postman_collection.json
├── package.json
└── README.md
```

## 9. Environment and security notes

- Do not commit `.env` files, MongoDB credentials, JWT secrets or API keys.
- Passwords are hashed with bcrypt before being stored.
- Protected backend routes verify the JWT; frontend route guards are only a user-experience layer, not the security boundary.
- Recruiters can only edit their own company profile, jobs and applicants.
- Recruiter notes are private to the recruiter/admin API; candidate application-history responses exclude them.
- Only candidates can report a listing; only admins can review or dismiss reports.
- Disabling a company closes that company’s open jobs. Re-enabling the company does not automatically reopen them.
- Candidates can only view their own application history and upload their own resume.
- Resume files are restricted to PDF and 5 MB.
- Local uploads are stored on the server filesystem. Some hosting providers use ephemeral filesystems, meaning uploaded files may disappear after a restart/redeploy. For a persistent public deployment, connect a file-storage service (for example Cloudinary or S3-compatible storage) before using real users.
- Configure `CLIENT_URL` to the frontend origin when deploying. If using multiple frontend origins, separate them with commas.
- This starter does not implement email delivery, external identity verification, real payments or a production-grade malware scanning service.

## 10. Build the frontend

```bash
npm run build
```

The Vite production output is generated in `client/dist`.

## 11. Deployment details
 
The project is deployed as three separate pieces: a static frontend on Netlify, a Node/Express API on a backend host, and a MongoDB Atlas database.
 
**Live frontend:** https://heartfelt-gelato-37ffa5.netlify.app
 
### Database — MongoDB Atlas
1. Create a cluster, a database and a database user.
2. Under **Network Access**, allow the backend host to connect (for hosted backends without a fixed IP, `0.0.0.0/0` is commonly used; keep the database password strong).
3. Copy the connection string and use it as `MONGODB_URI` in the backend environment variables.
 
### Backend — Express API (Render)
Deployed as a **Web Service** on Render, connected to this GitHub repository.
 
- **Language/runtime:** Node
- **Root directory:** `server`
- **Build command:** `npm install`
- **Start command:** `npm start`
- **Environment variables:**
 
| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long, random private secret |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | `https://heartfelt-gelato-37ffa5.netlify.app` (no trailing slash) |
 
- After deploying, check that `https://launchpad-job-internship-portal.onrender.com/api/health` responds.
- Optionally run `npm run seed:demo --prefix server` once against the production database to create the demo accounts and sample jobs.
 
### Frontend — Netlify
- **Base/root directory:** `client`
- **Build command:** `npm run build`
- **Publish directory:** `client/dist` (shown as `dist` when the base directory is `client`)
- **Environment variable:** `VITE_API_URL` = `https://launchpad-job-internship-portal.onrender.com/api`
- **SPA routing:** `client/public/_redirects` contains `/* /index.html 200`, so React Router routes such as `/jobs` or `/login` work on refresh.
- `VITE_API_URL` is read at build time, so **redeploy the site after changing it**.
 
### Connecting the pieces
1. The frontend sends API requests to `VITE_API_URL`.
2. The backend only accepts requests from the origin(s) listed in `CLIENT_URL` (CORS). If the live site shows network/CORS errors, check that this matches the Netlify URL exactly.
3. The backend connects to MongoDB Atlas using `MONGODB_URI`.
 
### Known deployment limitations
- **Resume uploads:** PDFs are stored on the backend's local filesystem. Render's free web services use an ephemeral filesystem, so uploaded resumes can disappear after a restart or redeploy. Use persistent storage (Cloudinary or S3-compatible) before real use.
- **Cold starts:** on Render's free tier the web service spins down after a period of inactivity, so the first request after a break (including login) can take up to a minute.
- **Demo data:** the demo accounts in Section 6 use a public password. Change or remove them on any public instance, and use fictional data only.

## 12. API reference

See [`docs/API_ENDPOINTS.md`](docs/API_ENDPOINTS.md) for the endpoint list, [`docs/Launchpad.postman_collection.json`](docs/Launchpad.postman_collection.json) for API testing, [`docs/CLASS_REFERENCE_GUIDE.md`](docs/CLASS_REFERENCE_GUIDE.md) for a map from your class code to this project, and [`docs/UPGRADE_NOTES.md`](docs/UPGRADE_NOTES.md) for safely applying updates to an existing local setup.
