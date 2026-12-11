# CodeArena — Online Coding & Competitive Programming Platform

CodeArena is a full-stack competitive programming and algorithmic practice platform built on the **MERN** stack (MongoDB, Express.js, React.js, Node.js). Inspired by LeetCode, Codeforces, and HackerRank, CodeArena features genuine code execution via real sandbox engines, real-time automated judging with multi-case verdicts (AC, WA, TLE, MLE, RE, CE), timed contests with ICPC scoring and penalty time, live WebSockets updates, personalized coding analytics with heatmaps, and a rich admin management dashboard.

---

## ⚡ Key Highlights & Architecture

- **Real Code Execution & Multi-Sandbox Architecture:**
  - **Isolated Local Sandbox:** Secure, resource-guarded runner with CPU timeouts, memory caps, stripped environments, and isolated process groups (supporting C++, Python 3, Java, JavaScript/Node.js).
  - **Judge0 CE API Integration:** Full REST API support with base64 payload encoding and asynchronous status polling.
  - **Piston API Integration:** Plug-and-play multi-language execution in containerized environments.
- **Advanced Monaco Editor Workspace:**
  - VS Code Monaco Editor with syntax highlighting, language selection, font resizing, draft auto-saving to local storage, code reset, fullscreen mode, and sample test case execution.
- **Automated Judge & Verdict System:**
  - Evaluates both sample and hidden test cases.
  - Normalized whitespace and newline comparison.
  - Accurate verdicts: `Accepted` (AC), `Wrong Answer` (WA), `Time Limit Exceeded` (TLE), `Memory Limit Exceeded` (MLE), `Runtime Error` (RE), `Compilation Error` (CE).
- **Timed Competitive Contests:**
  - Scheduled contests (Live / Running, Upcoming, Ended).
  - Live synchronized countdown timers.
  - Real-time ICPC penalty time calculation (solve time + 20 minutes per wrong attempt).
  - Live scoreboard updates broadcast via Socket.IO.
- **Analytics & Developer Dashboard:**
  - Submission activity timeline / heatmap.
  - Solved problems by difficulty (Easy, Medium, Hard).
  - Language usage distribution (Python, C++, Java, JS).
  - Current & longest coding streaks.
  - Achievement badges and personalized recommended practice problems based on skill gaps.
- **Admin Control Panel:**
  - Author and edit problems with Markdown, constraints, input/output specifications.
  - Configure sample and hidden test cases.
  - Live sandbox service health monitor and latency ping.
  - Contest scheduler and announcements broadcaster.
  - Submissions rejudge trigger.

---

## 🚀 Pre-Seeded Demo Accounts

The database comes pre-populated with verified algorithmic problems, test cases, live contests, and demo accounts:

| Role | Username | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `Admin@CodeArena2025!` | Full platform administration, sandbox health, problem authoring |
| **Grandmaster** | `tourist_alex` | `Password123!` | 2150 rating, 15 solved problems, 7-day streak |
| **Contestant** | `algorithm_pro` | `Password123!` | 1850 rating, active contest participant |
| **Developer** | `coder_sam` | `Password123!` | 1420 rating, practicing algorithms |

*The login page also provides 1-click quick-fill buttons for these demo accounts.*

---

## 🛠️ Tech Stack

- **Frontend:**
  - React 18 + Vite
  - Tailwind CSS (Dark theme default inspired by VS Code and competitive IDEs)
  - Monaco Editor (`@monaco-editor/react`)
  - Socket.IO Client
  - Recharts (Data visualizations & activity analytics)
  - Lucide React (Modern iconography)
  - Canvas Confetti (Celebration on Accepted verdict)
- **Backend:**
  - Node.js & Express.js
  - MongoDB & Mongoose
  - Socket.IO (Real-time contest updates and judging progress)
  - JWT Authentication & bcrypt password hashing
  - Helmet & CORS security
  - Express Rate Limit
- **Judge Sandbox:**
  - Dual-mode architecture: Native Isolated Runner / Judge0 API / Piston API

---

## 📦 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB running locally on port `27017` or a MongoDB Atlas connection string.
- (Optional) `g++`, `python3`, `javac`, or a Judge0 API key.

### 1. Backend Setup
```bash
cd server
npm install

# Configure environment (default points to local MongoDB and local sandbox)
cp .env.example .env

# Seed the database with problems, test cases, and contests
npm run seed

# Start backend server (runs on port 5120)
npm start
```

### 2. Frontend Setup
```bash
cd ../client
npm install

# Start Vite dev server (runs on port 3000)
npm run dev
```

Open **`http://localhost:3000`** in your browser.

---

## ⚙️ Sandbox Execution Configuration

In `server/.env`, configure the `JUDGE_ENGINE` variable:

```env
# Supported: "local", "judge0", "piston"
JUDGE_ENGINE=local

# If using Judge0 (e.g., via RapidAPI or self-hosted):
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your_rapidapi_key
JUDGE0_HOST=judge0-ce.p.rapidapi.com

# If using Piston:
PISTON_API_URL=https://emkc.org/api/v2/piston
```

---

## 📡 REST API Endpoints

### Authentication
- `POST /api/auth/register` — Register a new contestant account
- `POST /api/auth/login` — Login with username/email and password
- `GET /api/auth/me` — Get current authenticated user profile
- `PUT /api/auth/profile` — Update user bio and avatar
- `POST /api/auth/bookmark/:problemId` — Toggle problem bookmark

### Problems
- `GET /api/problems` — Browse problems with search, filters (difficulty, tags, solved/unsolved), sorting, pagination
- `GET /api/problems/:slug` — Get problem details, constraints, sample test cases, and starter code
- `POST /api/problems` — (Admin) Author a new problem with sample and hidden test cases
- `PUT /api/problems/:id` — (Admin) Update problem metadata
- `DELETE /api/problems/:id` — (Admin) Delete problem and associated test suites

### Submissions & Judge
- `POST /api/submissions/run` — Run code against sample test cases (interactive Run button)
- `POST /api/submissions/submit` — Submit code for full evaluation against hidden test cases
- `GET /api/submissions` — Submissions feed with filters (verdict, language, user, problem)
- `GET /api/submissions/:id` — View submission metrics, test case breakdown, and code
- `POST /api/submissions/:id/rejudge` — (Admin) Rejudge a submission

### Contests
- `GET /api/contests` — List live, upcoming, and past contests
- `GET /api/contests/:slug` — Contest workspace details and announcements
- `POST /api/contests/:id/register` — Register for a contest
- `GET /api/contests/:id/leaderboard` — Real-time contest scoreboard with ICPC penalty points
- `POST /api/contests` — (Admin) Create and schedule a contest
- `POST /api/contests/:id/announcements` — (Admin) Broadcast contest announcement

### Analytics & Leaderboard
- `GET /api/leaderboard` — Global user rankings by rating and solved count
- `GET /api/users/:username` — Public user profile
- `GET /api/users/:username/stats` — Coding analytics, activity heatmap, language breakdown, topic distribution

### Admin Console
- `GET /api/admin/stats` — Platform metrics & verdict counts
- `GET /api/admin/health` — Sandbox health check probe & latency
- `GET /api/admin/users` — User management
- `PUT /api/admin/users/:id/role` — Update user permissions (`user` / `admin`)
