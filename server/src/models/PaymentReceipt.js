const mongoose = require("mongoose");

const PaymentReceiptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    enrollment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enrollment",
    },

    orderId: { type: String, required: true },
    paymentId: { type: String, required: true },

    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    provider: { type: String, default: "razorpay" },

    status: { type: String, enum: ["SUCCESS", "FAILED"], default: "SUCCESS" },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

PaymentReceiptSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("PaymentReceipt", PaymentReceiptSchema);
