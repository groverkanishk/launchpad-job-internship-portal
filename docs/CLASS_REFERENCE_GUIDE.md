# How Launchpad maps to your class Fullstack code

This guide refers to the `Fullstack/Backend` and `Fullstack/frontend` folders in the `BCA-Sec-A-main` class ZIP.

## Backend mapping

| In the class project | In Launchpad | What it does here |
|---|---|---|
| `Backend/server.js` | `server/server.js` | Creates the Express app, enables JSON/CORS and connects the API routes. |
| `database/mongodb.js` | `server/database/mongodb.js` | Connects Mongoose to MongoDB using `MONGODB_URI` from `.env`. |
| `model/userModel.js` | `server/model/User.js` | Stores account name, email, hashed password, role and profile fields. |
| — | `server/model/Job.js` | Stores job and internship listings. |
| — | `server/model/Company.js` | Stores the recruiter's company profile. |
| — | `server/model/Application.js` | Connects a candidate to a job and stores application status. |
| — | `server/model/Notification.js` | Stores in-app notifications for a user. |
| — | `server/model/JobReport.js` | Stores candidate reports about job listings and their admin review status. |
| `controller/user.js` | `server/controller/authController.js` | Handles register, login and the current-user request. |
| — | Other files in `server/controller/` | Handle profile, company, jobs, applications, job reports, notifications and admin features. |
| `routes/userRouter.js` | Files in `server/routes/` | Connect URL paths and HTTP methods to controller functions. |
| `middleware/auth.js` | `server/middleware/auth.js` | Reads the Bearer token, verifies it and checks roles/ownership. |

A typical request works like this:

1. The browser sends an HTTP request to a route, for example `POST /api/auth/login`.
2. The route calls the matching controller function.
3. The controller reads or updates data through a Mongoose model.
4. The controller sends a JSON response to the browser.
5. For protected routes, the authentication middleware verifies the token before the controller runs.

## Frontend mapping

| In the class project | In Launchpad | What it does here |
|---|---|---|
| `pages/Login.jsx` | `client/src/pages/Login.jsx` | Login form with React state and navigation after success. |
| `pages/Signup.jsx` | `client/src/pages/Register.jsx` | Creates candidate or recruiter accounts. |
| `pages/Dashboard.jsx` | Candidate, Recruiter and Admin dashboard pages | Shows a different dashboard for each account role. |
| `components/ProtectedRoute.jsx` | `client/src/components/ProtectedRoute.jsx` | Prevents signed-out users or the wrong role from opening private pages. |
| `App.jsx` with BrowserRouter/Routes | `client/src/App.jsx` | Defines the application pages and URL routes. |
| Axios requests in each page | `client/src/api.js` | Shared Axios instance; attaches the saved JWT to requests automatically. |

## Concepts to understand for the viva

- **React state:** form values and page data are stored with `useState`.
- **Event handling:** form `onChange` updates values; `onSubmit` sends the request.
- **Axios:** sends HTTP requests from the React application to the Express API.
- **React Router:** changes pages without a full page reload.
- **MongoDB model:** defines which fields are stored for each type of record.
- **Controller:** contains the logic for one action, such as registering a user or applying for a job.
- **JWT:** the server signs a token after login; the frontend sends it in the `Authorization: Bearer ...` header.
- **Middleware:** checks the token and permissions before protected controller functions run.
- **bcrypt:** hashes passwords before they are stored and compares a submitted password with the saved hash during login.

## Differences from the classroom exercise

The project keeps the same underlying stack and approach, but its account roles are `candidate`, `recruiter` and `admin` rather than `Student`, `Teacher` and `Admin`. The portal uses an environment variable for its JWT secret and database URL instead of hard-coded connection details. Public registration cannot create an Admin account. The frontend also uses one shared Axios file and an authentication context to avoid repeating token-handling code on every page.

Before your viva, practise explaining the login flow, how a candidate applies to a job, how a recruiter changes an application status and saves private notes, how a candidate reports a listing, how an admin reviews a report, and how the database links a user, company, job, application and report.
