const mongoose = require("mongoose");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeEmail = (email = "") => String(email).trim().toLowerCase();

const sanitizeUser = (userDoc) => {
  if (!userDoc) return null;
  const obj = typeof userDoc.toObject === "function" ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  return obj;
};

const pickAllowedFields = (source = {}, allowedKeys = []) => {
  const result = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      result[key] = source[key];
    }
  }
  return result;
};

const recalculateCourseStats = (course) => {
  const reviews = course.reviews || [];
  const count = reviews.length;
  if (count === 0) {
    course.rating = 0;
    course.reviewsCount = 0;
    return;
  }

  const validRatings = reviews
    .map((r) => Number(r.rating))
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 5);

  const avg =
    validRatings.length > 0
      ? validRatings.reduce((sum, n) => sum + n, 0) / validRatings.length
      : 0;

  course.rating = Number(avg.toFixed(1));
  course.reviewsCount = count;
};

const getAuthCookieOptions = (isProduction) => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 24 * 60 * 60 * 1000,
  path: "/",
});

module.exports = {
  isValidObjectId,
  escapeRegex,
  normalizeEmail,
  sanitizeUser,
  pickAllowedFields,
  recalculateCourseStats,
  getAuthCookieOptions,
};
