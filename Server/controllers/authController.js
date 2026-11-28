const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const localStore = require("../config/localStore");

// =========================
// REGISTER USER
// =========================
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    // Check if all fields are provided
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72 ||
      name.trim().length > 80
    ) {
      return res.status(400).json({
        message: "Enter your name, a valid email, and a password of 8 to 72 characters",
      });
    }

    const cleanName = name.trim();

    // Check if user already exists
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = mongoose.connection.readyState === 1
      ? await User.findOne({ email: normalizedEmail })
      : localStore.findUserByEmail(normalizedEmail);

    if (existingUser) {
      return res.status(400).json({
        message: "An account with this email already exists. Try logging in.",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = mongoose.connection.readyState === 1
      ? await User.create({
          name: cleanName,
          email: normalizedEmail,
          password: hashedPassword,
        })
      : localStore.createUser({
          name: cleanName,
          email: normalizedEmail,
          password: hashedPassword,
        });

    const newUserId = String(user._id || user.id);
    const token = jwt.sign({ userId: newUserId }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

// =========================
// LOGIN USER
// =========================
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // Check if email and password are provided
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // Find user by email
    const normalizedEmail = email.trim().toLowerCase();
    const user = mongoose.connection.readyState === 1
      ? await User.findOne({ email: normalizedEmail })
      : localStore.findUserByEmail(normalizedEmail);

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // Compare password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // Create JWT token
    const userId = user._id || user.id;

    const token = jwt.sign(
      { userId: String(userId) },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: userId,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

// =========================
// EXPORT CONTROLLERS
// =========================
module.exports = {
  registerUser,
  loginUser,
};