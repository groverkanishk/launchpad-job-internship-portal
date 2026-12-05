# Updating an existing Launchpad installation

This update adds private recruiter notes, company administration and candidate job reports. It does not add any npm dependencies and does not require deleting or reseeding your MongoDB data.

## Important: keep your local configuration

Your `server/.env` contains your MongoDB Atlas URI and JWT secret. Your `client/.env` contains your frontend API URL. These files are intentionally not included in the ZIP.

1. Stop the running development servers with `Ctrl + C` in the VS Code terminal.
2. Make a backup copy of your current `job-internship-portal` folder.
3. Extract the updated ZIP into your existing `job-internship-portal` folder and allow files to merge/overwrite.
4. Do not delete `server/.env`, `client/.env` or any files in `server/uploads/`.
5. Check that `server/.env` still contains your Atlas `MONGODB_URI` and `JWT_SECRET`.
6. Start the project again from the root folder:

   ```bash
   npm run dev
   ```

No database reset or demo seed command is needed. Your current users, company, jobs and applications stay in MongoDB Atlas. The `JobReport` collection and its index are created automatically the first time the report model is used.

## Test the new features

### Private recruiter notes

1. Sign in as `recruiter@jobportal.demo`.
2. Open a job's applicant list.
3. Enter a note in **Private recruiter notes** and click **Save note**.
4. Sign in as `candidate@jobportal.demo`. The candidate's application history does not include recruiter notes.

### Candidate job reports and admin review

1. Sign in as a candidate and open a job detail page.
2. Select **Report this listing**, choose a reason and submit the report.
3. Sign in as `admin@jobportal.demo` and open the Admin Dashboard's **Reports** tab.
4. Mark the report reviewed, dismiss it, or choose **Review & close job**.
5. The candidate receives an in-app notification when the report is reviewed.

A candidate can report a particular listing once. If a report is marked reviewed with `closeJob: true`, the listing is closed and no longer appears in public job search.

### Company administration

1. Sign in as admin and open the **Companies** tab.
2. Disable or re-enable a company.
3. Disabling a company closes its open listings and prevents that recruiter from publishing or reopening jobs until the company is enabled again.
4. Re-enabling a company does not automatically reopen previously closed jobs. An admin can reopen a listing from the **Job listings** tab.

Use the demo company only when you are comfortable closing its three sample jobs during the test. Re-enable the company and reopen the sample listings afterward if you need them for a presentation.
