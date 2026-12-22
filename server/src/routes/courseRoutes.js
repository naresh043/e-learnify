const express = require("express");
const Course = require("../models/Course");
const verifyToken = require("../middleware/verifyToken");
const requireAdmin = require("../middleware/requireAdmin");
const {
  isValidObjectId,
  escapeRegex,
  recalculateCourseStats,
} = require("../utils/validators");

const router = express.Router();

// GET /api/courses/reviews/all -> Public community reviews
router.get("/reviews/all", async (req, res, next) => {
  try {
    const { reviewType, search, limit } = req.query;
    const courses = await Course.find({ "reviews.0": { $exists: true } })
      .select("courseName reviews")
      .lean();

    let allReviews = courses.flatMap((course) =>
      (course.reviews || []).map((review) => ({
        ...review,
        courseId: course._id,
        courseName: course.courseName || "Course",
      }))
    );

    if (reviewType && ["Positive", "Neutral", "Negative"].includes(reviewType)) {
      allReviews = allReviews.filter((r) => r.reviewType === reviewType);
    }

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      allReviews = allReviews.filter(
        (r) =>
          r.name?.toLowerCase().includes(q) ||
          r.courseName?.toLowerCase().includes(q) ||
          r.feedback?.toLowerCase().includes(q)
      );
    }

    allReviews.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    const maxLimit = Number(limit);
    if (Number.isFinite(maxLimit) && maxLimit > 0) {
      allReviews = allReviews.slice(0, Math.min(maxLimit, 100));
    }

    res.json({
      success: true,
      count: allReviews.length,
      data: allReviews,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/courses -> Browse courses with optional search, filters, sorting, pagination
router.get("/", async (req, res, next) => {
  try {
    const { search, category, level, price, sort, page, limit } = req.query;
    const query = {};

    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), "i");
      query.$or = [
        { courseName: rx },
        { category: rx },
        { instructor: rx },
        { description: rx },
      ];
    }

    if (category && category !== "all") {
      query.category = String(category).trim();
    }

    if (level && level !== "all") {
      query.courseLevel = String(level).trim();
    }

    if (price === "free") {
      query.price = 0;
    } else if (price === "paid") {
      query.price = { $gt: 0 };
    }

    const sortMap = {
      newest: { createdAt: -1 },
      rating: { rating: -1, reviewsCount: -1 },
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      popular: { enrolledCount: -1, reviewsCount: -1 },
      name: { courseName: 1 },
    };
    const sortOption = sortMap[sort] || { createdAt: -1 };

    const usePagination = page !== undefined || limit !== undefined;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = usePagination ? Math.min(50, Math.max(1, Number(limit) || 12)) : 0;

    let courseQuery = Course.find(query).sort(sortOption);
    if (usePagination) {
      courseQuery = courseQuery.skip((pageNum - 1) * limitNum).limit(limitNum);
    }

    const [courses, total, categories] = await Promise.all([
      courseQuery.lean(),
      Course.countDocuments(query),
      Course.distinct("category"),
    ]);

    res.json({
      success: true,
      count: courses.length,
      total,
      page: usePagination ? pageNum : 1,
      totalPages: usePagination ? Math.max(1, Math.ceil(total / limitNum)) : 1,
      categories: categories.filter(Boolean).sort(),
      data: courses,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/courses/:id -> Get one course
router.get("/:id", async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid course ID." });
    }

    const course = await Course.findById(req.params.id).lean();
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    }
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
});

// POST /api/courses -> Create course (Admin only)
router.post("/", verifyToken, requireAdmin, async (req, res, next) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json({
      success: true,
      message: "Course created successfully.",
      data: course,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "Course name already exists." });
    }
    next(err);
  }
});

// PUT /api/courses/:id -> Update course (Admin only)
router.put("/:id", verifyToken, requireAdmin, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid course ID." });
    }

    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    }
    res.json({
      success: true,
      message: "Course updated successfully.",
      data: course,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/courses/:id -> Delete course (Admin only)
router.delete("/:id", verifyToken, requireAdmin, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid course ID." });
    }

    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    }
    res.json({
      success: true,
      message: "Course deleted successfully.",
      data: course,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/courses/:id/reviews -> Submit review (authenticated user)
router.post("/:id/reviews", verifyToken, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid course ID." });
    }

    const rating = Number(req.body.rating);
    const feedback = String(req.body.feedback || "").trim();
    const suggestions = String(req.body.suggestions || "").trim();
    const difficultyLevel = ["Beginner", "Intermediate", "Advanced"].includes(
      req.body.difficultyLevel
    )
      ? req.body.difficultyLevel
      : "Beginner";

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    if (feedback.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Please write at least 5 characters of feedback.",
      });
    }

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    }

    const reviewType =
      rating >= 4 ? "Positive" : rating === 3 ? "Neutral" : "Negative";

    course.reviews.push({
      user: req.user._id,
      name: req.user.name,
      image: req.user.avatar,
      rating,
      feedback,
      suggestions,
      difficultyLevel,
      reviewType,
      date: new Date(),
    });

    recalculateCourseStats(course);
    await course.save();

    res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      data: {
        reviews: course.reviews,
        rating: course.rating,
        reviewsCount: course.reviewsCount,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/courses/:id/reviews
router.get("/:id/reviews", async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid course ID." });
    }

    const course = await Course.findById(req.params.id).select("reviews").lean();
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    }

    res.json({
      success: true,
      count: course.reviews.length,
      data: course.reviews,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
