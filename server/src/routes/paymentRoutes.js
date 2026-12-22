const express = require("express");
const crypto = require("node:crypto");
const Enrollment = require("../models/Enrollment");
const PaymentReceipt = require("../models/PaymentReceipt");
const Course = require("../models/Course");
const User = require("../models/User");
const auth = require("../middleware/verifyToken");
const { getRazorpayClient } = require("../config/razorpay");
const { env } = require("../config/env");
const { isValidObjectId } = require("../utils/validators");

const router = express.Router();

// POST /api/payment/create-order -> Authoritative server-side pricing
router.post("/create-order", auth, async (req, res, next) => {
  try {
    const razorpay = getRazorpayClient();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: "Payment gateway is not configured on the server.",
      });
    }

    const { courseId } = req.body;
    if (!isValidObjectId(courseId)) {
      return res.status(400).json({
        success: false,
        message: "Valid courseId is required.",
      });
    }

    const course = await Course.findById(courseId).select("_id courseName price");
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found.",
      });
    }

    const authoritativePrice = Number(course.price);
    if (!Number.isFinite(authoritativePrice) || authoritativePrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "This course is free and does not require payment.",
      });
    }

    const existingEnrollment = await Enrollment.findOne({
      user: req.user._id,
      course: courseId,
    });
    if (existingEnrollment) {
      return res.status(409).json({
        success: false,
        message: "You are already enrolled in this course.",
      });
    }

    const options = {
      amount: Math.round(authoritativePrice * 100),
      currency: "INR",
      receipt: `rcpt_${Date.now()}_${req.user._id.toString().slice(-6)}`,
      notes: {
        userId: req.user._id.toString(),
        courseId: course._id.toString(),
        amount: authoritativePrice,
      },
    };

    const order = await razorpay.orders.create(options);

    res.json({
      success: true,
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: env.RAZORPAY_KEY_ID,
      courseName: course.courseName,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/payment/verify-payment -> HMAC timing-safe check & atomic enrollment
router.post("/verify-payment", auth, async (req, res, next) => {
  try {
    const razorpay = getRazorpayClient();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: "Payment gateway is not configured on the server.",
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      courseId,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !isValidObjectId(courseId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required payment verification fields.",
      });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    const sigBuffer = Buffer.from(String(razorpay_signature), "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");

    if (
      sigBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature.",
      });
    }

    const [order, course] = await Promise.all([
      razorpay.orders.fetch(razorpay_order_id),
      Course.findById(courseId).select("_id courseName price"),
    ]);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course no longer exists.",
      });
    }

    // Verify order ownership and authoritative amount
    if (
      order.notes?.userId !== req.user._id.toString() ||
      order.notes?.courseId !== courseId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Payment order does not match this user or course.",
      });
    }

    const expectedPaise = Math.round(Number(course.price) * 100);
    if (order.amount !== expectedPaise) {
      return res.status(400).json({
        success: false,
        message: "Payment amount mismatch.",
      });
    }

    const amount = order.amount / 100;

    // Idempotency check
    const alreadyEnrolled = await Enrollment.findOne({
      user: req.user._id,
      course: courseId,
    });

    if (alreadyEnrolled) {
      const existingReceipt = await PaymentReceipt.findOne({
        user: req.user._id,
        course: courseId,
      }).sort({ createdAt: -1 });

      return res.json({
        success: true,
        alreadyEnrolled: true,
        receipt: existingReceipt
          ? {
              receiptId: existingReceipt._id,
              paymentId: existingReceipt.paymentId,
              orderId: existingReceipt.orderId,
              amount: existingReceipt.amount,
              currency: existingReceipt.currency,
              courseName: course.courseName,
              date: existingReceipt.createdAt,
            }
          : null,
      });
    }

    const enrollment = await Enrollment.create({
      user: req.user._id,
      course: courseId,
      payment: {
        provider: "razorpay",
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
        amount,
        currency: order.currency || "INR",
        paidAt: new Date(),
        status: "paid",
      },
    });

    const [receipt] = await Promise.all([
      PaymentReceipt.create({
        user: req.user._id,
        course: courseId,
        enrollment: enrollment._id,
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        amount,
        currency: order.currency || "INR",
        status: "SUCCESS",
      }),
      User.findByIdAndUpdate(req.user._id, {
        $inc: { "stats.coursesEnrolled": 1 },
      }),
      Course.findByIdAndUpdate(courseId, {
        $inc: { enrolledCount: 1 },
      }),
    ]);

    res.json({
      success: true,
      message: "Payment verified and enrolled successfully.",
      receipt: {
        receiptId: receipt._id,
        paymentId: receipt.paymentId,
        orderId: receipt.orderId,
        amount: receipt.amount,
        currency: receipt.currency,
        courseName: course.courseName,
        date: receipt.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/payment/my-receipts -> Authenticated user's payment history
router.get("/my-receipts", auth, async (req, res, next) => {
  try {
    const receipts = await PaymentReceipt.find({ user: req.user._id })
      .populate("course", "courseName courseLogo category")
      .sort({ createdAt: -1 })
      .lean();

    const formatted = receipts.map((r) => ({
      receiptId: r._id,
      orderId: r.orderId,
      paymentId: r.paymentId,
      amount: r.amount,
      currency: r.currency || "INR",
      provider: r.provider || "razorpay",
      status: r.status,
      date: r.createdAt,
      courseId: r.course?._id || null,
      courseName: r.course?.courseName || "Course (removed)",
      courseLogo: r.course?.courseLogo || "",
      category: r.course?.category || "",
    }));

    res.json({
      success: true,
      count: formatted.length,
      data: formatted,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
