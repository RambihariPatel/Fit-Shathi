# FitSaathi Campus

> **Move More. Stay Consistent. Grow Together.**  
> Smart India Hackathon Problem Statement **SIH26196** by **AICTE** (Category: Software • Theme: Fitness & Sports)

FitSaathi Campus is an inclusive, community-driven college fitness companion built with the MERN stack. It encourages college students across all fitness levels to stay active through personal activity tracking, adaptive weekly goals, campus challenges, teams, fair consistency-based leaderboards, automatic achievement badges, Exam Mode streak protection, and real-time Recharts analytics.

---

## Project Structure

```text
Fit-Sathii/
├── backend/              # Node.js + Express.js + MongoDB (Mongoose) REST API
│   ├── src/
│   │   ├── config/       # Database connector & shared domain constants
│   │   ├── controllers/  # Auth, User, Activity, Goal, Challenge, Team, Leaderboard, Dashboard, Analytics
│   │   ├── middleware/   # JWT authentication & centralized error handling
│   │   ├── models/       # Mongoose schemas (User, Activity, Goal, Challenge, Team)
│   │   ├── routes/       # Modular Express REST routes
│   │   ├── services/     # Streak engine, MET calorie estimator, fair points & badge engine
│   │   ├── utils/        # Idempotent seeder for 5 official campus challenges
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/             # React.js (Vite) + Tailwind CSS + Recharts + Framer Motion
    ├── public/           # Custom landing hero illustration
    ├── src/
    │   ├── api/          # Axios client with JWT interceptor
    │   ├── components/   # Dark sidebar AppShell, modals, reusable SaaS cards
    │   ├── constants/    # Activity categories, colors, onboarding options
    │   ├── context/      # AuthContext & ToastContext (with badge unlock alerts)
    │   ├── pages/        # Landing, Auth, 15-field Onboarding, Dashboard, Activities, Goals, Challenges, Teams, Leaderboard, Achievements, Analytics, Profile
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    └── package.json
```

---

## Key Features Implemented

1. **Landing Page** — Modern SaaS landing experience with custom campus fitness hero illustration, How It Works, Key Features, Student Benefits, live Challenge Preview, and SIH26196 footer.
2. **JWT Authentication** — Student registration, login, logout, bcrypt password hashing, protected frontend & backend routes, and form validation.
3. **15-Field Personalized Onboarding** — 4-step guided wizard collecting name, age, optional gender/height/weight, fitness level, goal, daily time, preferred activities, weekly frequency, workout time, facilities, challenge preference, notifications, and optional accessibility needs. Auto-creates a starter weekly goal.
4. **Live Student Dashboard** — Real MongoDB statistics (total minutes, activities completed, streak, weekly goal progress, MET-estimated calories clearly marked as an estimate), 7-day Recharts chart, recent self-reported activities, campus challenges, earned badges, and quick workout logging.
5. **Activity Tracking (9 Categories)** — Full CRUD for Walking, Running, Yoga, Cycling, Gym / Weight Training, Push-ups, Team Sports, Stretching, and General Exercise. Manually entered logs are transparently labelled **Self-reported**.
6. **Personal Fitness Goals** — Set weekly duration and session targets by activity with live automatic progress calculation and completed/pending tracking.
7. **Campus Challenges** — Auto-seeds 5 official campus challenges (7-Day Walking, 30-Day Fitness, Daily 20-Minute Workout, Weekly Running, Active Campus), plus custom challenge creation, join/leave, team enrollment, individual progress, and challenge leaderboards.
8. **Teams & Community** — Create teams (Branch/Hostel/Club/Friends), share invite codes, join/leave, view combined team stats & challenges, and captain-only management controls.
9. **Fair Consistency Leaderboard** — Student & Team rankings sortable by Fair Consistency Points, Weekly Activity Minutes, Completed Activities, and Challenge Points, with current user rank highlight and private data protection.
10. **Rewards & Achievements** — Automatic, deduplicated badge awarding for *First Workout*, *7-Day Streak*, *30-Day Consistency*, *Walking Champion*, *Challenge Winner*, and *Team Player*, plus Exam Mode streak protection.
11. **Progress Analytics** — Interactive Recharts Daily (14d), Weekly (8w), Monthly (6m) charts, Activity Distribution Donut, Goal Completion overview, 30-day Streak Calendar Heatmap, and Workout History.
12. **Profile & Settings** — Edit personal info, onboarding preferences, notification & accessibility preferences, toggle Exam Mode, change password securely, and log out.

---

## Running Locally

### Prerequisites
- **Node.js** (v18+)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or update `MONGO_URI` in `backend/.env` to a MongoDB Atlas connection string)

### 1. Start the Backend API
```bash
cd backend
npm install
# Verify backend/.env (already pre-configured for local MongoDB)
npm run dev
```
The API starts at `http://localhost:5000` and automatically seeds the 5 official campus challenges if they do not exist.

### 2. Start the Frontend App
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Project Credits
- **Problem Statement**: SIH26196 (AICTE) — *Ideas that can boost fitness activities and assist in keeping fit*
- **Institution**: Department of Computer Science & Engineering, Sagar Institute of Research & Technology-Excellence (SIRTE), Bhopal (RGPV)
- **Team Members**: Rambihari Patel, Pradeep Lodhi, Pratik Deshmukh, Nitin Keer
