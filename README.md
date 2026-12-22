# E-Tech — Modern E-Learning Platform

Full-stack MERN developer e-learning platform featuring a redesigned SaaS UI, light/dark theme design system, real-time learning analytics dashboard, course bookmarking, reviews, developer roadmaps, and server-verified Razorpay checkout with downloadable PDF receipts.

## Architecture

```text
e-learning/
├── .gitignore
├── README.md
├── CHANGELOG.md
├── client/                     # React 18 + Vite 5 + Redux Toolkit + Recharts + Framer Motion
│   ├── .env.example
│   ├── index.html              # Google Fonts (Plus Jakarta Sans, Inter, JetBrains Mono)
│   ├── package.json
│   ├── vercel.json             # SPA rewrite rule
│   └── src/
│       ├── main.jsx
│       ├── App.jsx             # Lazy-loaded routes + ThemeProvider + MotionConfig
│       ├── AppInitializer.jsx  # Session check with network retry state
│       ├── assets/             # Static SVGs & Lottie animations
│       ├── components/
│       │   ├── common/         # Navbar, Footer, LoadingSpinner
│       │   ├── layout/         # Authenticated App Shell (Sidebar + Topbar) & PublicLayout
│       │   ├── payment/        # PaymentSuccessPopup modal
│       │   └── ui/             # Reusable token-based UI primitives (Button, Badge, Modal, etc.)
│       ├── config/             # constants.js & axiosConfig.js
│       ├── context/            # ThemeContext (persistent Light / Dark mode)
│       ├── hooks/              # useAuth, useScrollRestoration
│       ├── pages/
│       │   ├── landing/        # Modern marketing landing page
│       │   ├── auth/           # Split-screen Login & SignUp
│       │   ├── home/           # Analytics Learning Dashboard
│       │   ├── courses/        # Catalog (filters, sort, bookmarks) & CourseDetail (+ reviews)
│       │   ├── enrolled/       # Active enrollments & progress tracking
│       │   ├── roadmaps/       # Developer roadmaps
│       │   ├── profile/        # Profile, CompletedCourses, PaymentReceipts, AccountSettings
│       │   ├── about/          # Platform overview
│       │   └── NotFound.jsx    # 404 page
│       ├── routes/             # PrivateRoute, PublicRoute
│       ├── services/           # Centralized API layer (api.js)
│       ├── store/              # Redux Toolkit store & slices
│       ├── styles/             # tokens.css, global.css, and scoped CSS Modules
│       └── utils/              # formatters.js, downloadReceipt.js
└── server/                     # Express 5 + Mongoose 8 + Helmet + Rate Limit + Razorpay
    ├── .env.example
    ├── package.json
    ├── server.js               # Entry point (loads env, connects DB, starts HTTP server)
    └── src/
        ├── app.js              # Security middleware, CORS, rate limiters, routes, health check
        ├── config/             # env.js, db.js, razorpay.js
        ├── controllers/        # enrollmentController.js (incl. dashboard summary analytics)
        ├── middleware/         # verifyToken.js, requireAdmin.js, errorMiddleware.js
        ├── models/             # User, Course, CourseRoadmap, Enrollment, PaymentReceipt
        ├── routes/             # auth, users, courses, courseroadmap, enrollments, payment
        └── utils/              # validators.js (ObjectId, regex escaping, rating aggregation)
```

## Key Features

- **Design System:** Midnight Slate & Indigo (`#4F46E5`) with Electric Teal (`#0D9488`) accents, full CSS custom property tokens, persistent Light/Dark mode, and `Plus Jakarta Sans` + `Inter` + `JetBrains Mono`.
- **Learning Analytics Dashboard (`/app`):** Real KPI cards, Recharts progress bar chart & status donut chart, Continue Learning cards, and filterable community reviews.
- **Public & Authenticated Catalog (`/courses`, `/app/courses`):** Search, category/level/price filters, sorting, and real DB-backed saved course bookmarks.
- **Course Detail & Reviews:** Authoritative server-side Razorpay checkout, free enrollment, bookmark toggle, and live review submission that recalculates course rating & review count.
- **Payment Receipts (`/app/me/receipts`):** View past verified purchases and download formatted PDF receipts anytime.
- **Responsive Mobile-First UX:** Collapsible desktop sidebar, slide-over mobile/tablet drawer, responsive tables/cards, accessible modals/focus rings, and `prefers-reduced-motion` support.

## Getting Started

### 1. Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env   # Fill in MONGO_URI, JWT_SECRET, etc.
npm start              # or npm run dev (uses nodemon)
```

### 2. Frontend (`client/`)

```bash
cd client
npm install
cp .env.example .env   # Optional: set VITE_API_URL=http://localhost:3000
npm run dev
```

Build for production:

```bash
cd client
npm run build
```

## API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Server health status |
| `GET` | `/api/auth/me` | Required | Current session & sanitized user |
| `POST` | `/api/users/register` | Public | Create account |
| `POST` | `/api/users/login` | Public | Email/password login |
| `POST` | `/api/users/google-login` | Public | Google ID token login |
| `POST` | `/api/users/logout` | Public | Clear session cookie |
| `GET` | `/api/users/profile` | Required | Current user profile |
| `PATCH` | `/api/users/:id` | Owner/Admin | Update allowlisted profile fields |
| `PATCH` | `/api/users/change-password` | Required | Change password (legacy `/forgot-password` aliased) |
| `DELETE` | `/api/users/me` | Required | Delete account + enrollments + receipts |
| `GET/POST/DELETE` | `/api/users/me/saved-courses(/:courseId)` | Required | Manage course bookmarks |
| `GET` | `/api/users` | Admin | List users (passwords excluded) |
| `GET` | `/api/courses` | Public | Browse courses (search, category, level, price, sort, paginate) |
| `GET` | `/api/courses/reviews/all` | Public | Community reviews with filters |
| `GET` | `/api/courses/:id` | Public | Course details |
| `POST` | `/api/courses/:id/reviews` | Required | Submit review & recalculate rating |
| `POST/PUT/DELETE` | `/api/courses(/:id)` | Admin | Manage courses |
| `GET` | `/api/courseroadmap(/:id)` | Public | Browse roadmaps (search, category, level) |
| `POST/PATCH/DELETE` | `/api/courseroadmap(/:id)` | Admin | Manage roadmaps |
| `GET` | `/api/enrollments/me/summary` | Required | Dashboard KPIs & chart series |
| `GET` | `/api/enrollments/me/enrolled-courses` | Required | Active enrollments |
| `GET` | `/api/enrollments/me/completed-courses` | Required | Completed courses |
| `POST` | `/api/enrollments/courses/:courseId/enroll` | Required | Free course enrollment |
| `PATCH` | `/api/enrollments/courses/:courseId/progress` | Required | Update progress (`0–100`) |
| `POST` | `/api/payment/create-order` | Required | Authoritative Razorpay order creation |
| `POST` | `/api/payment/verify-payment` | Required | Timing-safe HMAC verify & enrollment |
| `GET` | `/api/payment/my-receipts` | Required | User's payment history |

## Deployment Notes

- **Vercel (`client/`):** Set **Root Directory** to `client`. Configure `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`, and optionally `VITE_RAZORPAY_KEY_ID`.
- **Render (`server/`):** Set **Root Directory** to `server`, start command `npm start`. Set all env vars from `server/.env.example`, including `NODE_ENV=production` and `CORS_ORIGINS`.
