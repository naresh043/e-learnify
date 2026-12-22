const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const { sanitizeUser } = require("../utils/validators");
const router = express.Router();

// GET /api/auth/me -> check authentication & return sanitized user
router.get("/me", verifyToken, (req, res) => {
  return res.json({
    success: true,
    authenticated: true,
    user: sanitizeUser(req.user),
  });
});

module.exports = router;
