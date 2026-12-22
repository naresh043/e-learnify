const mongoose = require("mongoose");
const validator = require("validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { env, getJwtSecret } = require("../config/env");

const SOCIAL_KEYS = ["linkedin", "github", "twitter"];

const optionalUrlValidator = {
  validator: function (value) {
    if (!value || value.trim() === "") return true;
    return validator.isURL(value, { require_protocol: true });
  },
  message: "Invalid URL format (include http:// or https://).",
};

const cleanSocialLinks = (socialLinks) => {
  if (!socialLinks || typeof socialLinks !== "object") return;
  for (const key of SOCIAL_KEYS) {
    if (
      typeof socialLinks[key] === "string" &&
      socialLinks[key].trim() === ""
    ) {
      socialLinks[key] = undefined;
    }
  }
};

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      validate: {
        validator: validator.isEmail,
        message: "Invalid email address.",
      },
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },

    provider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    avatar: {
      type: String,
      validate: optionalUrlValidator,
      default:
        "https://t3.ftcdn.net/jpg/07/24/59/76/240_F_724597608_pmo5BsVumFcFyHJKlASG2Y2KpkkfiYUU.jpg",
    },

    password: {
      type: String,
      minlength: 6,
      required: function () {
        return this.provider === "local";
      },
    },

    // Profile fields
    phone: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    bio: { type: String, trim: true, maxlength: 600, default: "" },
    dateOfBirth: { type: Date, default: null },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other", "Prefer not to say", ""],
      default: "",
    },
    profession: { type: String, trim: true, default: "" },
    experience: { type: String, trim: true, default: "" },

    interests: [
      {
        type: String,
        trim: true,
        validate: {
          validator: (value) => Boolean(value && value.trim().length > 0),
          message: "Interest cannot be empty.",
        },
      },
    ],

    socialLinks: {
      linkedin: { type: String, trim: true, validate: optionalUrlValidator },
      github: { type: String, trim: true, validate: optionalUrlValidator },
      twitter: { type: String, trim: true, validate: optionalUrlValidator },
    },

    savedCourses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],

    stats: {
      coursesEnrolled: { type: Number, default: 0, min: 0 },
      coursesCompleted: { type: Number, default: 0, min: 0 },
      certificatesEarned: { type: Number, default: 0, min: 0 },
      studyHours: { type: Number, default: 0, min: 0 },
    },
  },
  { timestamps: true }
);

userSchema.pre("save", function (next) {
  if (this.dateOfBirth === "") {
    this.dateOfBirth = undefined;
  }

  if (Array.isArray(this.interests)) {
    this.interests = this.interests
      .map((i) => (typeof i === "string" ? i.trim() : ""))
      .filter(Boolean);
  }

  cleanSocialLinks(this.socialLinks);

  if (typeof this.avatar === "string" && this.avatar.trim() === "") {
    this.avatar = undefined;
  }

  next();
});

userSchema.pre(["findOneAndUpdate", "updateOne"], function (next) {
  const update = this.getUpdate() || {};

  const sanitizeTarget = (target) => {
    if (!target || typeof target !== "object") return;
    if (target.dateOfBirth === "") target.dateOfBirth = null;
    if (typeof target.avatar === "string" && target.avatar.trim() === "") {
      target.avatar = undefined;
    }
    if (target.interests === "") {
      target.interests = [];
    } else if (Array.isArray(target.interests)) {
      target.interests = target.interests
        .map((i) => (typeof i === "string" ? i.trim() : ""))
        .filter(Boolean);
    }
    cleanSocialLinks(target.socialLinks);
  };

  sanitizeTarget(update);
  sanitizeTarget(update.$set);

  next();
});

userSchema.virtual("enrollments", {
  ref: "Enrollment",
  localField: "_id",
  foreignField: "user",
});

userSchema.methods.getJWT = function () {
  return jwt.sign(
    { id: this._id.toString(), email: this.email, role: this.role },
    getJwtSecret(),
    { expiresIn: env.JWT_EXPIRES_IN }
  );
};

userSchema.methods.validatePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

const stripPassword = (_doc, ret) => {
  delete ret.password;
  return ret;
};

userSchema.set("toObject", { virtuals: true, transform: stripPassword });
userSchema.set("toJSON", { virtuals: true, transform: stripPassword });

module.exports = mongoose.model("User", userSchema);
