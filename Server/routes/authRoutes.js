const express = require("express");

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");
const rateLimit = require("../middleware/rateLimit");

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many attempts. Please wait a few minutes and try again.",
});

// Register
router.post("/register", authLimiter, registerUser);

// Login
router.post("/login", authLimiter, loginUser);

module.exports = router;
