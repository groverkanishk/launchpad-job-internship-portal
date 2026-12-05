# Launchpad REST API endpoints

Base URL: `http://localhost:5000/api`

Send `Authorization: Bearer <token>` on all protected routes. Request and response bodies use JSON unless the endpoint is a multipart PDF upload.

## Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API health check |
| POST | `/auth/register` | Public | Register candidate or recruiter |
| POST | `/auth/login` | Public | Login and receive JWT |
| GET | `/auth/me` | Signed in | Get current account |

Register body:

```json
{
  "name": "Demo Candidate",
  "email": "candidate@example.com",
  "password": "Password123",
  "role": "candidate"
}
```

`role` must be `candidate` or `recruiter`; public registration cannot create an admin account.

## Profile and company

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| PUT | `/profile` | Signed in | Update current profile |
| POST | `/profile/resume` | Candidate | Upload PDF in multipart field `resume` (max 5 MB) |
| GET | `/companies/me` | Recruiter | Get own company profile |
| PUT | `/companies/me` | Recruiter | Create/update own company profile |

Profile example:

```json
{
  "name": "Demo Candidate",
  "phone": "+91 90000 00000",
  "location": "Gurugram, India",
  "education": "BCA, 2nd year",
  "skills": ["React", "Node.js", "MongoDB"],
  "bio": "Computer applications student interested in web development."
}
```

## Jobs

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/jobs` | Public | List open jobs; supports `q`, `location`, `skill`, `type`, `experienceLevel`, `workplace`, `page`, `limit` |
| GET | `/jobs/:id` | Public (optional token) | Job details and `hasApplied` for signed-in candidates |
| GET | `/jobs/mine` | Recruiter | List own jobs and application counts |
| POST | `/jobs` | Recruiter | Publish a job (requires a company profile) |
| PUT | `/jobs/:id` | Owner recruiter or admin | Edit a job |
| DELETE | `/jobs/:id` | Owner recruiter or admin | Delete a job and its applications |

Create job example:

```json
{
  "title": "Frontend Developer Intern",
  "description": "Build responsive user interfaces with our product team.",
  "location": "Gurugram, India",
  "type": "Internship",
  "workplace": "Hybrid",
  "experienceLevel": "Fresher",
  "salaryMin": 12000,
  "salaryMax": 18000,
  "skills": ["React", "JavaScript", "CSS"],
  "eligibility": "Students pursuing BCA, B.Tech or a related degree.",
  "deadline": "2027-01-31"
}
```

## Applications

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/applications/job/:jobId` | Candidate | Apply to a job |
| GET | `/applications/mine` | Candidate | List own applications |
| GET | `/applications/job/:jobId` | Job's recruiter or admin | View applicants for a job |
| PATCH | `/applications/:id/status` | Job's recruiter or admin | Update application status |
| PATCH | `/applications/:id/notes` | Job's recruiter or admin | Save private recruiter notes (max 2,000 characters) |

Apply body:

```json
{ "coverLetter": "I am interested in this internship because…" }
```

Status update body:

```json
{ "status": "Shortlisted" }
```

Allowed status values: `Applied`, `Shortlisted`, `Interview`, `Rejected`. Recruiter notes are internal and are excluded from the candidate `/applications/mine` response.

## Job reports

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/reports/jobs/:jobId` | Candidate | Report a job listing for admin review (one report per candidate per job) |

Example body:

```json
{
  "reason": "Misleading information",
  "details": "The stipend in the description does not match the stated range."
}
```

Allowed reasons: `Misleading information`, `Expired or unavailable`, `Inappropriate content`, `Duplicate listing`, `Other`.

Admin report-review body:

```json
{ "status": "Reviewed", "closeJob": true }
```

Set `closeJob` to `true` only when the report is marked `Reviewed`; the job status is then set to `Closed`.

## Notifications

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/notifications` | Signed in | List own notifications and unread count |
| PATCH | `/notifications/:id/read` | Notification owner | Mark one notification read |
| PATCH | `/notifications/read-all` | Signed in | Mark all own notifications read |

## Admin

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/admin/overview` | Admin | Platform counts |
| GET | `/admin/users` | Admin | Search/filter users (`q`, `role`, `page`, `limit`) |
| PATCH | `/admin/users/:id/toggle` | Admin | Enable/disable candidate or recruiter |
| GET | `/admin/jobs` | Admin | Review all job listings |
| GET | `/admin/companies` | Admin | List companies and their recruiter owners |
| PATCH | `/admin/companies/:id/toggle` | Admin | Enable/disable a company; disabling closes its open jobs |
| GET | `/admin/reports` | Admin | List candidate-submitted job reports |
| PATCH | `/admin/reports/:id/review` | Admin | Mark a report Reviewed or Dismissed; optionally close its job |

## Important authorization rules

- Only candidates can apply and view their own application history.
- Only recruiters can create job listings; they must have a company profile.
- A recruiter can edit/delete only jobs they own and review applicants only for their jobs.
- Only the job’s recruiter (or an admin) can save its application notes; candidate history responses never include those notes.
- Only candidate accounts can submit job reports, and only admins can review them.
- Disabling a company closes its open jobs and prevents the recruiter from publishing new jobs while the company is disabled.
- Admin can review all jobs and applications and can edit/delete any job.
- Public registration cannot create an admin account; create the demo admin through the seed script for local evaluation.
