const express = require("express");
const router = express.Router();
const auth = require("../middleware/verifyToken");
const enrollmentCtrl = require("../controllers/enrollmentController");

// GET /api/enrollments/me/summary -> real dashboard KPIs & chart series
router.get("/me/summary", auth, enrollmentCtrl.getMyDashboardSummary);

// POST /api/enrollments/courses/:courseId/enroll
router.post("/courses/:courseId/enroll", auth, enrollmentCtrl.enrollInCourse);

// GET /api/enrollments/me/enrolled-courses
router.get("/me/enrolled-courses", auth, enrollmentCtrl.getMyEnrolledCourses);

// GET /api/enrollments/me/completed-courses
router.get("/me/completed-courses", auth, enrollmentCtrl.getCompletedCourses);

// PATCH /api/enrollments/courses/:courseId/progress
router.patch("/courses/:courseId/progress", auth, enrollmentCtrl.updateProgress);

module.exports = router;
