# Skill Match — AI-Powered Job Recruitment and Skill Matching Platform

A full-stack MERN (`MongoDB`, `Express.js`, `React.js`, `Node.js`) recruitment platform built with `Tailwind CSS`, `JWT + bcrypt` role-based authentication, `Google Gemini API`, `Cloudinary`, `Nodemailer`, and `Lucide React`.

---

## Key Features

- **Separate Login & Registration Portals**: Dedicated authentication flows and role-isolated dashboards for **Job Seekers**, **Companies**, and **Administrators**.
- **AI Skill Compatibility Engine**: Calculates transparent compatibility percentages (`70% Skills + 15% Qualification + 15% Experience`) showing exact **Matching Skills**, **Missing Skills**, and **Qualification Fit**.
- **AI Advertisement Generator (Google Gemini)**: Companies enter natural-language hiring requirements and receive an editable, structured job advertisement draft with **Generate**, **Regenerate**, **Edit**, **Preview**, and **Publish** controls (never auto-published without employer confirmation).
- **Private Company Verification Workflow**: Companies upload business registration documents (Certificate of Incorporation, GST Certificate, etc.) to private storage accessible **only** to authorized Administrators. Only Admin approval grants the **Blue Verified Badge**.
- **Advanced Job Search Engine**: Filter active opportunities by job title, required skills, qualification, experience, location, salary range, employment type, and verified-only status.
- **Email Communication (Nodemailer)**: Sends application confirmations, new applicant alerts, interview invitations, status updates, verification outcomes, and spam-protected candidate inquiries.
- **Admin Governance Console**: Review private verification documents, approve/reject badges, suspend companies, deactivate accounts, remove suspicious job posts, and resolve company reports.

---

## Project Structure

```text
skill match/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/       # JWT role auth & global error handler
│   │   ├── models/           # 8 MongoDB collections (User, Company, Job, Application, VerificationRequest, SavedJob, Notification, Report)
│   │   ├── routes/           # auth, seeker, company, jobs, ai, admin, notifications
│   │   ├── seed/seed.js      # Sample data generator
│   │   ├── services/         # Gemini AI, Cloudinary/local upload, Nodemailer
│   │   ├── utils/            # Match engine & input sanitization
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/client.js
    │   ├── components/       # Logo, VerifiedBadge, DashboardLayout, JobCard, JobDetailModal, ProtectedRoute
    │   ├── context/AuthContext.jsx
    │   ├── pages/            # Landing, PublicJobs, CompanyPublicProfile, Auth Portals, Seeker/Company/Admin Dashboards
    │   └── App.jsx
    ├── .env.example
    └── package.json
```

---

## Running Locally

### Prerequisites
- Node.js v18+ (tested with v22)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 1. Configure Backend Environment Variables
Inspect `backend/.env` (created from `backend/.env.example`):

- `MONGODB_URI`: MongoDB connection string (defaults to `mongodb://127.0.0.1:27017/skillmatch`).
- `JWT_SECRET`: Secret string used to sign JWT tokens.
- `GEMINI_API_KEY`: Your Google Gemini API key from [Google AI Studio](https://aistudio.google.com/). *(If left blank, the AI Ad Generator uses a structured local template fallback and notifies you in the UI.)*
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Optional Cloudinary credentials. *(If left blank, resumes/logos save to `backend/uploads/public` and verification docs save to private `backend/uploads/private_verifications`.)*
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`: Optional Nodemailer SMTP credentials (e.g., Gmail App Password or Mailtrap). *(If left blank, emails are safely logged to the backend console in dev mode.)*

### 2. Install Dependencies & Seed Database
```bash
# Backend
cd backend
npm install
npm run seed

# Frontend
cd ../frontend
npm install
```

### 3. Start Backend & Frontend Servers
Open two terminals:

**Terminal 1 (Backend on port 5000):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend on port 5173):**
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Demo Credentials (Created by `npm run seed`)

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Job Seeker** | `aarav@skillmatch.in` | `Password@123` | Has HTML, CSS, JS, React.js, MongoDB |
| **Job Seeker 2** | `priya@skillmatch.in` | `Password@123` | Full Stack Node.js Engineer |
| **Company (Verified)** | `hr@technova.in` | `Password@123` | Displays Blue Verified Badge |
| **Company (Pending)** | `talent@nexaweblabs.com` | `Password@123` | Has pending GST verification request |
| **Administrator** | `admin@skillmatch.in` | `Password@123` | Can inspect private docs & approve badges |
