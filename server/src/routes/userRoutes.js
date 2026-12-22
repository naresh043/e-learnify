const { OAuth2Client } = require("google-auth-library");
const express = require("express");
const bcrypt = require("bcrypt");
const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const PaymentReceipt = require("../models/PaymentReceipt");
const verifyToken = require("../middleware/verifyToken");
const requireAdmin = require("../middleware/requireAdmin");
const { env } = require("../config/env");
const {
  isValidObjectId,
  normalizeEmail,
  sanitizeUser,
  pickAllowedFields,
  getAuthCookieOptions,
} = require("../utils/validators");

const router = express.Router();

const getGoogleClient = () => {
  if (!env.GOOGLE_CLIENT_ID) return null;
  return new OAuth2Client(env.GOOGLE_CLIENT_ID);
};

const PROFILE_ALLOWED_FIELDS = [
  "name",
  "avatar",
  "phone",
  "location",
  "bio",
  "dateOfBirth",
  "gender",
  "profession",
  "experience",
  "interests",
  "socialLinks",
];

// POST /api/users/register
router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      provider: "local",
    });

    const token = newUser.getJWT();
    res.cookie("token", token, getAuthCookieOptions(env.isProduction));

    return res.status(201).json({
      success: true,
      authenticated: true,
      message: "Account created successfully.",
      data: sanitizeUser(newUser),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/users/login
router.post("/login", async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (user.provider === "google" && !user.password) {
      return res.status(401).json({
        success: false,
        message: "This account uses Google Sign-In. Please continue with Google.",
      });
    }

    const isMatch = await user.validatePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = user.getJWT();
    res.cookie("token", token, getAuthCookieOptions(env.isProduction));

    return res.status(200).json({
      success: true,
      authenticated: true,
      message: "Login successful.",
      data: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/users/google-login
router.post("/google-login", async (req, res, next) => {
  try {
    const client = getGoogleClient();
    if (!client) {
      return res.status(503).json({
        success: false,
        message: "Google Sign-In is not configured on the server.",
      });
    }

    const { token } = req.body;
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Google token is required.",
      });
    }

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = normalizeEmail(payload.email);
    const { name, picture, sub } = payload;

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        name: name || email.split("@")[0],
        email,
        googleId: sub,
        avatar: picture,
        provider: "google",
      });
    } else if (!user.googleId) {
      user.googleId = sub;
      if (!user.avatar && picture) user.avatar = picture;
      await user.save();
    }

    const jwtToken = user.getJWT();
    res.cookie("token", jwtToken, getAuthCookieOptions(env.isProduction));

    return res.status(200).json({
      success: true,
      message: "Google login successful.",
      data: sanitizeUser(user),
      authenticated: true,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/users/logout
router.post("/logout", (req, res) => {
  const cookieOpts = getAuthCookieOptions(env.isProduction);
  delete cookieOpts.maxAge;
  res.clearCookie("token", cookieOpts);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});

// Password change handler (mounted at both /change-password and legacy /forgot-password)
const handleChangePassword = async (req, res, next) => {
  try {
    const newPassword = String(req.body.newPassword || req.body.password || "");
    const currentPassword = String(req.body.currentPassword || "");

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters long.",
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.password) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: "Please enter your current password.",
        });
      }
      const isMatch = await user.validatePassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Current password is incorrect.",
        });
      }
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password updated successfully.",
    });
  } catch (err) {
    next(err);
  }
};

router.patch("/change-password", verifyToken, handleChangePassword);
router.patch("/forgot-password", verifyToken, handleChangePassword);

// GET /api/users/profile
router.get("/profile", verifyToken, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password").lean();
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
});

// Saved / bookmarked courses
router.get("/me/saved-courses", verifyToken, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select("savedCourses")
      .populate(
        "savedCourses",
        "courseName courseLogo category duration instructor rating reviewsCount price courseLevel completionCertificate"
      )
      .lean();

    const courses = (user?.savedCourses || []).filter(Boolean);
    res.json({
      success: true,
      count: courses.length,
      data: courses,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/me/saved-courses/:courseId", verifyToken, async (req, res, next) => {
  try {
    const { courseId } = req.params;
    if (!isValidObjectId(courseId)) {
      return res.status(400).json({ success: false, message: "Invalid course ID." });
    }

    const exists = await Course.exists({ _id: courseId });
    if (!exists) {
      return res.status(404).json({ success: false, message: "Course not found." });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $addToSet: { savedCourses: courseId } },
      { new: true }
    ).select("savedCourses");

    res.json({
      success: true,
      message: "Course saved to bookmarks.",
      data: updated.savedCourses,
    });
  } catch (err) {
    next(err);
  }
});

router.delete("/me/saved-courses/:courseId", verifyToken, async (req, res, next) => {
  try {
    const { courseId } = req.params;
    if (!isValidObjectId(courseId)) {
      return res.status(400).json({ success: false, message: "Invalid course ID." });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { savedCourses: courseId } },
      { new: true }
    ).select("savedCourses");

    res.json({
      success: true,
      message: "Course removed from bookmarks.",
      data: updated.savedCourses,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/users/me -> Delete authenticated account and related records
router.delete("/me", verifyToken, async (req, res, next) => {
  try {
    const userId = req.user._id;

    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    await Promise.all([
      Enrollment.deleteMany({ user: userId }),
      PaymentReceipt.deleteMany({ user: userId }),
    ]);

    const cookieOpts = getAuthCookieOptions(env.isProduction);
    delete cookieOpts.maxAge;
    res.clearCookie("token", cookieOpts);

    res.status(200).json({
      success: true,
      message: "Account and associated records deleted successfully.",
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/users -> Admin only, never expose passwords
router.get("/", verifyToken, requireAdmin, async (_req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/users/:id -> Owner or Admin only, strict field allowlist
router.patch("/:id", verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID." });
    }

    if (id !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You can only update your own profile.",
      });
    }

    const updates = pickAllowedFields(req.body, PROFILE_ALLOWED_FIELDS);
    if (updates.socialLinks && typeof updates.socialLinks === "object") {
      updates.socialLinks = pickAllowedFields(updates.socialLinks, [
        "linkedin",
        "github",
        "twitter",
      ]);
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: sanitizeUser(updatedUser),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
