# ResumeIQ – AI-Powered Resume Analyzer & Career Assistant

A full-stack web app where students upload a resume (PDF or DOCX), choose a target job role, optionally paste a job description, and receive a detailed report: overall score, ATS estimate, job match, skills gap, section feedback, improved summary, project ideas and interview questions. Reports are saved and can be downloaded as a branded PDF.

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, Tailwind CSS 3, React Router, Axios, Recharts, Lucide icons |
| Backend | Node.js, Express, REST APIs |
| Database | SQLite (via `better-sqlite3`), file created automatically |
| Auth | Email + password, `bcryptjs` hashing (bcrypt algorithm), JWT |
| Parsing | `pdf-parse` (PDF), `mammoth` (DOCX), `multer` (upload) |
| AI | Google Gemini (optional) with a working rule-based fallback |
| PDF report | `pdfkit` (generated on the server) |

## 1. Prerequisites

- **Node.js 20 or 22 (LTS)** – https://nodejs.org (check with `node -v`)
- **VS Code** (or any editor) and an internet connection for the first `npm install`
- Optional: a free Gemini API key from https://aistudio.google.com/apikey

## 2. Setup (about 3 minutes)

Open the `resumeiq` folder in VS Code, open the terminal (**Terminal → New Terminal**) and run:

```bash
npm run install:all     # installs root, server and client dependencies
npm run setup           # creates server/.env (with a random JWT secret) and initialises the database
npm run seed            # optional: creates a demo account
npm run dev             # starts backend (port 5000) and frontend (port 5173) together
```

Then open **http://localhost:5173**.

| Service | URL |
|---|---|
| Frontend (use this one) | http://localhost:5173 |
| Backend API | http://localhost:5000/api |
| Health check | http://localhost:5000/api/health |

### Accounts
- **Demo account** (after `npm run seed`): `demo@resumeiq.dev` / `Demo@1234`
- Or click **Get Started** and register. Passwords need 8+ characters with a letter and a number.

### Running the two servers separately
```bash
cd server && npm run dev      # terminal 1
cd client && npm run dev      # terminal 2
```

## 3. Enabling Gemini AI (optional)

1. Create a key at https://aistudio.google.com/apikey
2. Open `server/.env` and set `GEMINI_API_KEY=your_key_here` (optionally `GEMINI_MODEL`, default `gemini-2.5-flash`)
3. Restart the backend. The startup log shows `Analysis engine: Gemini ...`

The key stays on the server and is never sent to the browser. Without a key, or if a Gemini call fails, ResumeIQ uses its **rule-based engine**. Every report states clearly which engine produced it (a badge at the top of the report and in the PDF), and when Gemini fails the reason is shown. Nothing is faked.

## 4. Database

SQLite file: `server/data/resumeiq.db` (created automatically on first start; `npm run setup` or `npm run init-db --prefix server` also creates it and prints the tables).

- `users(id, full_name, email, password_hash, created_at)`
- `resumes(id, user_id → users, filename, extracted_text, uploaded_at)`
- `analyses(id, user_id → users, resume_id → resumes, job_role, job_description, overall_score, ats_score, match_score, analysis_json, created_at)`

Foreign keys are enforced with `ON DELETE CASCADE`. To reset everything, stop the server and delete `server/data/`. You can browse the file with the "SQLite Viewer" VS Code extension.

## 5. How the analysis works

1. The uploaded file's real signature is checked, then text is extracted. The original file is **not saved to disk**; only the extracted text is stored.
2. **Gemini mode:** a structured recruiter/ATS-evaluator prompt demands JSON only, forbids inventing skills or experience, and separates *missing* from *weak* information. The JSON is validated and normalised before it is saved.
3. **Rule-based mode:** sections are detected by headings; contact details, skills (about 150 aliases), measurable results and action verbs are extracted; each section is scored; the role is compared with a built-in skill profile for each role, and with the job description's keywords when provided. The improved summary and interview questions are assembled only from facts found in the resume.
4. ATS and match scores are **estimates**, not scores from any company's system, and this is stated in the UI and the PDF.

Sanity check without the web app: `cd server && npm run test:engine` runs the engine on a sample resume and prints the JSON.

## 6. REST API

All routes except register/login need `Authorization: Bearer <token>`. Users can only read their own data.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account, returns token |
| POST | `/api/auth/login` | Log in, returns token |
| GET | `/api/auth/me` | Current user (used for persistent login) |
| GET | `/api/resumes` | List my uploaded resumes |
| POST | `/api/resumes/upload` | Upload PDF/DOCX (field `resume`, max 5 MB) |
| DELETE | `/api/resumes/:id` | Delete a resume and its reports |
| POST | `/api/analysis/analyze` | Body `{resumeId, jobRole, jobDescription?}` |
| GET | `/api/analysis/history` | List my analyses |
| GET | `/api/analysis/:id` | Full report |
| GET | `/api/analysis/:id/pdf` | Download report as PDF |
| DELETE | `/api/analysis/:id` | Delete a report |
| GET / PUT | `/api/profile` | View / update name, email, password |

## 7. Security notes

Passwords hashed with bcrypt (cost 12); JWT with 7-day expiry; every private route checks the token and user existence; all queries are parameterised and scoped to `user_id`; uploads limited to 5 MB, PDF/DOCX only, verified by file signature and kept in memory; login/register and analysis endpoints are rate-limited; `helmet` headers; secrets live only in `server/.env` (which is git-ignored); API responses never include password hashes.

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| `npm install` fails on `better-sqlite3` | Use Node 20 or 22 LTS (prebuilt binaries exist). On Windows with a very new Node version, install LTS. If it still fails, install "Desktop development with C++" from Visual Studio Build Tools and retry. |
| "Cannot reach the server" in the browser | Backend is not running. Run `npm run dev` from the project root and check http://localhost:5000/api/health |
| Port 5000 or 5173 already in use | Change `PORT` in `server/.env`, and the proxy `target` in `client/vite.config.js`, or stop the other program. macOS: AirPlay uses port 5000, so set `PORT=5001` and update the proxy target. |
| Logged out after restarting the server | `JWT_SECRET` is missing. Run `npm run setup` once. |
| "No readable text was found" | The PDF is a scanned image. Export your resume as a text-based PDF or DOCX. |
| Report says rule-based although I added a key | Restart the backend after editing `.env`. If the key is set, the report banner shows the exact Gemini error (invalid key, quota, etc.). |
| Blank page / `Failed to resolve import` | Run `npm run install:all` again so the client dependencies exist. |
| Fonts look different offline | Fonts load from Google Fonts. The app works offline with fallback fonts. |

## 9. Production-style single-port run (optional)

```bash
npm run build     # builds client/dist
npm start         # backend serves the built site on http://localhost:5000
```

## 10. Project structure

```
resumeiq/
├── package.json                 root scripts (install:all, setup, dev, build)
├── README.md
├── client/
│   ├── index.html · vite.config.js · tailwind.config.js · postcss.config.js
│   └── src/
│       ├── main.jsx · App.jsx · index.css
│       ├── context/AuthContext.jsx       login state, persistent session
│       ├── services/api.js               Axios instance + error helper
│       ├── layouts/AppLayout.jsx         sidebar + mobile drawer
│       ├── components/                   ui.jsx (ScoreRing, Bar, Chip, dialogs…), AuthShell, PasswordInput
│       ├── pages/                        Landing, Login, Register, Dashboard, Analyze, Report, Resumes, History, Profile
│       ├── hooks/useTitle.js · utils/format.js
└── server/
    ├── server.js · .env.example
    ├── config/                          env.js, db.js (schema)
    ├── middleware/                      auth, upload, error
    ├── models/user.js
    ├── controllers/                     auth, resume, analysis, profile
    ├── routes/index.js
    ├── services/                        parser, ruleEngine, gemini, normalize, roles, pdfReport
    ├── utils/validate.js
    └── scripts/                         setup, init-db, seed-demo, test-engine
```

## 11. Limits worth knowing (good to mention in a viva)

- The rule-based engine matches keywords and structure. It cannot judge writing quality the way an AI model or a recruiter can, which is why Gemini is optional and results are labelled.
- Resume parsing depends on text-based files. Heavily designed multi-column PDFs can extract in a jumbled order, and the ATS estimate penalises some of this on purpose.
- ATS scores are estimates, never guarantees.
