const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/User");
const { isValidObjectId } = require("../utils/validators");

exports.enrollInCourse = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { courseId } = req.params;

    if (!isValidObjectId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    const course = await Course.findById(courseId).select("_id price courseName");
    if (!course) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    }

    if (Number(course.price) > 0) {
      return res.status(403).json({
        success: false,
        message: "Payment is required to enroll in this course.",
      });
    }

    const existing = await Enrollment.findOne({
      user: userId,
      course: courseId,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You are already enrolled in this course.",
        data: existing,
      });
    }

    const enrollment = await Enrollment.create({
      user: userId,
      course: courseId,
      startedAt: new Date(),
    });

    await Promise.all([
      User.findByIdAndUpdate(userId, {
        $inc: { "stats.coursesEnrolled": 1 },
      }),
      Course.findByIdAndUpdate(courseId, {
        $inc: { enrolledCount: 1 },
      }),
    ]);

    return res.status(201).json({
      success: true,
      message: "Enrolled successfully.",
      data: enrollment,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You are already enrolled in this course.",
      });
    }
    next(err);
  }
};

exports.getMyEnrolledCourses = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const enrollments = await Enrollment.find({
      user: userId,
      status: { $ne: "completed" },
    })
      .populate({
        path: "course",
        select:
          "courseName courseLogo category duration instructor rating reviewsCount price courseLevel courseLink completionCertificate",
      })
      .sort({ updatedAt: -1 })
      .lean();

    const validEnrollments = enrollments.filter((e) => e.course !== null);

    res.json({ success: true, count: validEnrollments.length, data: validEnrollments });
  } catch (err) {
    next(err);
  }
};

exports.getCompletedCourses = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const completed = await Enrollment.find({
      user: userId,
      status: "completed",
    })
      .populate({
        path: "course",
        select:
          "courseName courseLogo category courseLink duration instructor courseLevel rating completionCertificate",
      })
      .sort({ completedAt: -1, updatedAt: -1 })
      .lean();

    const validCourses = completed
      .filter((e) => e.course !== null)
      .map((e) => ({
        ...e.course,
        enrollmentId: e._id,
        completedAt: e.completedAt || e.updatedAt,
        startedAt: e.startedAt,
        progress: e.progress,
      }));

    res.status(200).json({
      success: true,
      count: validCourses.length,
      data: validCourses,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMyDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [enrollments, totalAvailableCourses, userDoc] = await Promise.all([
      Enrollment.find({ user: userId })
        .populate({
          path: "course",
          select:
            "courseName courseLogo category duration instructor rating price courseLevel courseLink completionCertificate",
        })
        .sort({ updatedAt: -1 })
        .lean(),
      Course.countDocuments(),
      User.findById(userId).select("savedCourses stats").lean(),
    ]);

    const validEnrollments = enrollments.filter((e) => e.course !== null);

    const activeEnrollments = validEnrollments.filter(
      (e) => e.status !== "completed" && e.status !== "cancelled"
    );
    const inProgressCount = activeEnrollments.filter(
      (e) => e.status === "in-progress" || (e.progress > 0 && e.progress < 100)
    ).length;
    const notStartedCount = activeEnrollments.filter(
      (e) => (e.progress || 0) === 0
    ).length;
    const completedEnrollments = validEnrollments.filter(
      (e) => e.status === "completed"
    );

    const averageProgress =
      validEnrollments.length > 0
        ? Math.round(
            validEnrollments.reduce((sum, e) => sum + (e.progress || 0), 0) /
              validEnrollments.length
          )
        : 0;

    const certificatesCount = completedEnrollments.filter(
      (e) => e.course?.completionCertificate
    ).length;

    const categoryMap = {};
    for (const e of validEnrollments) {
      const cat = e.course?.category || "General";
      categoryMap[cat] = (categoryMap[cat] || 0) + 1;
    }

    const categoryBreakdown = Object.entries(categoryMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const statusBreakdown = [
      { name: "Not Started", value: notStartedCount, key: "enrolled" },
      { name: "In Progress", value: inProgressCount, key: "in-progress" },
      { name: "Completed", value: completedEnrollments.length, key: "completed" },
    ];

    const progressByCourse = validEnrollments.slice(0, 6).map((e) => ({
      id: e.course._id,
      name:
        e.course.courseName.length > 18
          ? `${e.course.courseName.slice(0, 16)}…`
          : e.course.courseName,
      fullName: e.course.courseName,
      progress: e.progress || 0,
      status: e.status,
    }));

    res.json({
      success: true,
      data: {
        stats: {
          activeEnrolled: activeEnrollments.length,
          totalEnrolled: validEnrollments.length,
          inProgress: inProgressCount,
          completed: completedEnrollments.length,
          averageProgress,
          totalAvailableCourses,
          savedCoursesCount: userDoc?.savedCourses?.length || 0,
          certificatesEarned: certificatesCount,
        },
        statusBreakdown,
        categoryBreakdown,
        progressByCourse,
        activeCourses: activeEnrollments.slice(0, 4),
        recentCompleted: completedEnrollments.slice(0, 3),
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.updateProgress = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { courseId } = req.params;
    const rawProgress = Number(req.body.progress);

    if (!isValidObjectId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID.",
      });
    }

    if (
      req.body.progress === undefined ||
      Number.isNaN(rawProgress) ||
      rawProgress < 0 ||
      rawProgress > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Progress must be a number between 0 and 100.",
      });
    }

    const progress = Math.round(rawProgress);

    const existing = await Enrollment.findOne({
      user: userId,
      course: courseId,
    }).populate("course", "completionCertificate courseName");

    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Enrollment not found." });
    }

    const update = { progress };
    const statInc = {};

    if (progress >= 100) {
      if (existing.status !== "completed") {
        update.status = "completed";
        update.completedAt = new Date();
        statInc["stats.coursesCompleted"] = 1;
        statInc["stats.coursesEnrolled"] = -1;
        if (existing.course?.completionCertificate) {
          statInc["stats.certificatesEarned"] = 1;
        }
      }
    } else if (progress > 0) {
      if (existing.status === "completed") {
        statInc["stats.coursesCompleted"] = -1;
        statInc["stats.coursesEnrolled"] = 1;
        if (existing.course?.completionCertificate) {
          statInc["stats.certificatesEarned"] = -1;
        }
        update.completedAt = null;
      }
      update.status = "in-progress";
    } else {
      if (existing.status === "completed") {
        statInc["stats.coursesCompleted"] = -1;
        statInc["stats.coursesEnrolled"] = 1;
        if (existing.course?.completionCertificate) {
          statInc["stats.certificatesEarned"] = -1;
        }
        update.completedAt = null;
      }
      update.status = "enrolled";
    }

    const enrollment = await Enrollment.findOneAndUpdate(
      { user: userId, course: courseId },
      { $set: update },
      { new: true }
    ).populate({
      path: "course",
      select:
        "courseName courseLogo category duration instructor rating reviewsCount price courseLevel courseLink completionCertificate",
    });

    if (Object.keys(statInc).length > 0) {
      const user = await User.findById(userId).select("stats");
      if (user) {
        const nextEnrolled = Math.max(
          0,
          (user.stats?.coursesEnrolled || 0) + (statInc["stats.coursesEnrolled"] || 0)
        );
        const nextCompleted = Math.max(
          0,
          (user.stats?.coursesCompleted || 0) + (statInc["stats.coursesCompleted"] || 0)
        );
        const nextCertificates = Math.max(
          0,
          (user.stats?.certificatesEarned || 0) + (statInc["stats.certificatesEarned"] || 0)
        );
        await User.findByIdAndUpdate(userId, {
          $set: {
            "stats.coursesEnrolled": nextEnrolled,
            "stats.coursesCompleted": nextCompleted,
            "stats.certificatesEarned": nextCertificates,
          },
        });
      }
    }

    const updatedUser = await User.findById(userId).select("stats").lean();

    res.json({
      success: true,
      data: enrollment,
      stats: updatedUser?.stats || {},
    });
  } catch (err) {
    next(err);
  }
};
