import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  validateSignup,
  validateSignin,
  handleValidationErrors,
} from "../middleware/validate.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// POST /api/auth/signup
router.post(
  "/signup",
  validateSignup,
  handleValidationErrors,
  async (req, res) => {
    try {
      const { email, firstName, lastName, middleInitial, suffix, password } =
        req.body;
      const existing = await User.findOne({ email });
      if (existing)
        return res
          .status(409)
          .json({ success: false, message: "Email already registered" });

      const user = new User({
        email,
        firstName,
        lastName,
        middleInitial,
        suffix,
        password,
      });
      await user.save();

      const token = jwt.sign(
        { id: user._id, email: user.email, accountType: user.accountType },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN },
      );

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.status(201).json({
        success: true,
        message: "Account created",
        user: {
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          accountType: user.accountType,
        },
      });
    } catch (err) {
      console.error("Signup error:", err);
      if (err.name === "ValidationError") {
        return res.status(400).json({
          success: false,
          errors: Object.entries(err.errors).map(([path, e]) => ({
            path,
            msg: e.message,
          })),
        });
      }
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  },
);

// GET /api/auth/check-email?email=...
router.get("/check-email", async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ success: false });
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  res.json({ taken: !!user });
});

// POST /api/auth/signin
router.post(
  "/signin",
  validateSignin,
  handleValidationErrors,
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password))) {
        return res
          .status(401)
          .json({ success: false, message: "Invalid email or password" });
      }

      const token = jwt.sign(
        { id: user._id, email: user.email, accountType: user.accountType },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN },
      );

      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.json({
        success: true,
        message: "Signed in",
        user: {
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          accountType: user.accountType,
        },
      });
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  },
);

// POST /api/auth/signout
router.post("/signout", (req, res) => {
  res.clearCookie("token");
  res.json({ success: true, message: "Signed out" });
});

// GET /api/auth/me — protected route
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

export default router;
