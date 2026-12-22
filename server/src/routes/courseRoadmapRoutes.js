const express = require("express");
const router = express.Router();
const CourseRoadmap = require("../models/CourseRoadmap");
const verifyToken = require("../middleware/verifyToken");
const requireAdmin = require("../middleware/requireAdmin");
const { isValidObjectId, escapeRegex } = require("../utils/validators");

// GET /api/courseroadmap -> Get all roadmaps with optional search/filter
router.get("/", async (req, res, next) => {
  try {
    const { search, category, level } = req.query;
    const query = {};

    if (search && String(search).trim()) {
      const rx = new RegExp(escapeRegex(String(search).trim()), "i");
      query.$or = [
        { coursename: rx },
        { category: rx },
        { description: rx },
      ];
    }

    if (category && category !== "all") {
      query.category = String(category).trim();
    }

    if (level && level !== "all") {
      query.level = String(level).trim();
    }

    const [roadmaps, categories] = await Promise.all([
      CourseRoadmap.find(query).sort({ createdAt: -1 }).lean(),
      CourseRoadmap.distinct("category"),
    ]);

    res.json({
      success: true,
      count: roadmaps.length,
      categories: categories.filter(Boolean).sort(),
      data: roadmaps,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/courseroadmap/:id -> Get roadmap by ID
router.get("/:id", async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid roadmap ID.",
      });
    }

    const roadmap = await CourseRoadmap.findById(req.params.id).lean();
    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Course roadmap not found.",
      });
    }

    res.json({
      success: true,
      data: roadmap,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/courseroadmap -> Create roadmap (Admin only)
router.post("/", verifyToken, requireAdmin, async (req, res, next) => {
  try {
    const roadmap = await CourseRoadmap.create(req.body);
    res.status(201).json({
      success: true,
      message: "Roadmap created successfully.",
      data: roadmap,
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/courseroadmap/:id -> Update roadmap (Admin only)
router.patch("/:id", verifyToken, requireAdmin, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid roadmap ID.",
      });
    }

    const roadmap = await CourseRoadmap.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!roadmap) {
      return res
        .status(404)
        .json({ success: false, message: "Course roadmap not found." });
    }

    res.json({
      success: true,
      message: "Roadmap updated successfully.",
      data: roadmap,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/courseroadmap/:id -> Delete roadmap (Admin only)
router.delete("/:id", verifyToken, requireAdmin, async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid roadmap ID.",
      });
    }

    const roadmap = await CourseRoadmap.findByIdAndDelete(req.params.id);
    if (!roadmap) {
      return res
        .status(404)
        .json({ success: false, message: "Course roadmap not found." });
    }

    res.json({
      success: true,
      message: "Course roadmap deleted successfully.",
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
