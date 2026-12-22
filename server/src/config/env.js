const parseOrigins = (raw) => {
  const defaults = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://e-learnify-nine.vercel.app",
  ];
  if (!raw) return defaults;
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 3000,
  MONGO_URI: process.env.MONGO_URI || "",
  JWT_SECRET: process.env.JWT_SECRET || "",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d",
  COOKIE_MAX_AGE_MS: 24 * 60 * 60 * 1000,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || "",
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || "",
  ALLOWED_ORIGINS: parseOrigins(process.env.CORS_ORIGINS),
  isProduction: (process.env.NODE_ENV || "development") === "production",
};

const getJwtSecret = () => {
  if (env.JWT_SECRET) return env.JWT_SECRET;
  if (env.isProduction) {
    throw new Error("JWT_SECRET must be defined in production environment.");
  }
  return "dev-only-jwt-secret-change-in-env";
};

module.exports = { env, getJwtSecret };
