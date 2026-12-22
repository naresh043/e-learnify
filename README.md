# E-Tech E-Learning Platform

Full-stack MERN e-learning application with a React + Vite frontend (`client/`) and an Express 5 + MongoDB backend (`server/`).

## Project Structure

```text
e-learning/
├── .gitignore
├── README.md
├── client/                     # React 18 + Vite + Redux Toolkit frontend
│   ├── .env.example
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   ├── vite.config.js
│   ├── public/
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── AppInitializer.jsx
│       ├── assets/             # Static SVGs and Lottie animations
│       ├── components/         # Shared UI (common, layout, payment)
│       ├── config/             # Axios instance and constants
│       ├── hooks/              # Custom React hooks
│       ├── pages/              # Route views grouped by domain
│       │   ├── about/
│       │   ├── auth/
│       │   ├── courses/
│       │   ├── enrolled/
│       │   ├── home/
│       │   ├── landing/
│       │   ├── profile/
│       │   └── roadmaps/
│       ├── routes/             # Private/public route guards
│       ├── store/              # Redux store and slices
│       ├── styles/             # Stylesheets mirroring components/pages
│       └── utils/              # Helper utilities (PDF receipt, profile fetch)
└── server/                     # Express 5 + Mongoose + Razorpay backend
    ├── .env.example
    ├── .gitignore
    ├── package.json
    ├── server.js               # Entry point (loads dotenv, connects DB, starts server)
    └── src/
        ├── app.js              # Express app setup, middleware, routes, error handler
        ├── config/             # MongoDB & Razorpay setup
        ├── controllers/        # Route controllers
        ├── middleware/         # Auth token verification & error handler
        ├── models/             # Mongoose schemas
        └── routes/             # Express route modules
```

## Getting Started

### Server

```bash
cd server
npm install
# Copy .env.example to .env and fill in real values
npm start
```

For auto-reload during development (`npm run dev`), install `nodemon` globally or as a dev dependency.

### Client

```bash
cd client
npm install
npm run dev
```

Build for production:

```bash
cd client
npm run build
```

## Environment Variables

- `server/.env.example`: `PORT`, `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
- `client/.env.example`: placeholder template for `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`, `VITE_RAZORPAY_KEY_ID` (values are currently defined inline in `constants.js`, `Login.jsx`, and `CourseDetail.jsx`)
