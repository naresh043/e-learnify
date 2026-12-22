# Changelog

## 2.0.0 — 2026-12-22 (Full Modernization)

### Visual Identity & Frontend
- Replaced fragmented multi-color styles and Bootstrap 5 with a centralized CSS custom-property design system (`tokens.css` + `global.css` + scoped CSS Modules).
- Added persistent Light / Dark theme toggle (`ThemeContext`) with pre-paint theme initialization.
- Loaded `Plus Jakarta Sans`, `Inter`, and `JetBrains Mono` via Google Fonts.
- Added reusable accessible UI primitives (`Button`, `Badge`, `Card`, `Modal`, `Skeleton`, `EmptyState`, `ErrorState`, `ProgressBar`, `StarRating`, `Breadcrumbs`).
- Rebuilt Landing page with hero product preview, features, 3-step workflow, stack section, FAQ accordion, and CTA.
- Rebuilt authenticated App Shell with collapsible desktop sidebar, slide-over mobile/tablet drawer, sticky topbar with quick search, theme switcher, and profile dropdown.
- Added new Analytics Learning Dashboard (`/app`) powered by real MongoDB data and Recharts visualizations.
- Added public catalog browsing (`/courses`, `/courses/:courseId`, `/roadmap`), saved course bookmarks, interactive course review submission, Payment Receipts page (`/app/me/receipts`), and 404 page.
- Enabled route-level code splitting (`React.lazy` + `Suspense`) and `MotionConfig reducedMotion="user"`.
- Fixed signup auth state, password change HTTP method mismatch, profile save response handling, post-delete logout redirect, AppInitializer non-401 handling, Navbar desktop menu toggle bug, CourseDetail currency/receipt modal bugs, EnrolledCourses completion sync, and Roadmaps alt/link/date bugs.

### Backend & Security
- Added centralized `src/config/env.js`, `src/utils/validators.js`, and `src/middleware/requireAdmin.js`.
- Added `helmet`, `express-rate-limit` (global + stricter auth limits), `GET /api/health`, and `nodemon` devDependency.
- Fixed paid-course free enrollment bypass (`select("_id price courseName")`).
- Hardened Razorpay `/create-order` (server-side authoritative pricing) and `/verify-payment` (timing-safe HMAC verification, order/user/course/amount checks, stats updates).
- Fixed TDZ variable shadowing crashes in `courseRoadmapRoutes.js`.
- Secured `GET /api/users` (admin-only, passwords stripped), `PATCH /api/users/:id` (ownership + field allowlist), and course/roadmap mutations (admin-only).
- Fixed `PATCH /api/users/change-password` (current password check + pre-hash length check; `/forgot-password` aliased).
- Fixed `DELETE /api/users/me` to clear session cookie and delete `PaymentReceipt` records.
- Added `role` and `savedCourses` fields on `User`, numeric `rating` setter on `Course.reviews`, and query indexes across schemas.
- Added `GET /api/enrollments/me/summary`, `GET /api/payment/my-receipts`, and `/api/users/me/saved-courses` endpoints.
- Added `dbConnect` error rethrowing, `CastError`/JWT/CORS handling in `errorMiddleware.js`, and production error masking.
