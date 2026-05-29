import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import zxcvbn from "zxcvbn";
import User from "../models/User.js";
import { authenticate, JWT_SECRET } from "../middleware/auth.js";

const router = express.Router();
const ALLOWED_DOMAIN = "@sanpablo.sti.edu.ph";

// ── Sign Up (public) ──
router.post("/signup", async (req, res) => {
  try {
    const { email, firstName, lastName, fullName, password } = req.body;

    // Support both firstName+lastName and legacy fullName
    const fn = (firstName || "").trim();
    const ln = (lastName || "").trim();
    const combinedName = fn && ln ? `${fn} ${ln}` : (fullName || "").trim();

    if (!email || !combinedName || !password) {
      return res.status(400).json({ error: "Email, full name, and password are required." });
    }

    if (!fn || !ln) {
      return res.status(400).json({ error: "First name and last name are required." });
    }

    if (!email.toLowerCase().endsWith(ALLOWED_DOMAIN)) {
      return res.status(400).json({ error: `Only ${ALLOWED_DOMAIN} emails are allowed.` });
    }

    if (password.length < 12) {
      return res.status(400).json({ error: "Password must be at least 12 characters." });
    }

    const strength = zxcvbn(password);
    if (strength.score < 2) {
      return res.status(400).json({ error: "Password is too weak." });
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ error: "Email is already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // All signups are members with no department — admin promotion via promote-admin.js or admin dashboard
    const user = await User.create({
      email,
      firstName: fn,
      lastName: ln,
      role: "member",
      department: "None",
      password: hashedPassword,
    });

    res.status(201).json({ message: "Sign up successful.", userId: user._id });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ error: "Server error during signup." });
  }
});

// ── Sign In (public) ──
router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role, department: user.department },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      message: "Sign in successful.",
      token,
      user: {
        userId: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        department: user.department,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    console.error("Signin error:", err);
    res.status(500).json({ error: "Server error during signin." });
  }
});

// ── Get Profile (authenticated) ──
router.get("/profile", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select("-password");
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json(user);
  } catch (err) {
    console.error("GET /profile error:", err);
    res.status(500).json({ error: "Failed to fetch profile." });
  }
});

// ── Update Profile (authenticated) ──
router.put("/profile", authenticate, async (req, res) => {
  try {
    const { firstName, lastName, fullName, department, avatar } = req.body;
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    // Handle firstName + lastName
    if (firstName !== undefined || lastName !== undefined) {
      const fn = (firstName !== undefined ? firstName : user.firstName || "").trim();
      const ln = (lastName !== undefined ? lastName : user.lastName || "").trim();
      if (!fn || !ln) {
        return res.status(400).json({ error: "First name and last name cannot be empty." });
      }
      user.firstName = fn;
      user.lastName = ln;
      user.fullName = `${fn} ${ln}`;
    } else if (fullName) {
      // Legacy fallback: if only fullName is sent, try to split it
      const parts = fullName.trim().split(/\s+/);
      user.firstName = parts[0] || user.firstName;
      user.lastName = parts.slice(1).join(" ") || user.lastName;
      user.fullName = fullName.trim();
    }

    // Avatar: validate format and size (max 500KB base64 ≈ 375KB image)
    if (avatar !== undefined) {
      if (avatar && !/^data:image\//.test(avatar) && avatar !== "") {
        return res.status(400).json({
          error: "Invalid avatar format. Avatar must be a base64-encoded data URI (data:image/...)."
        });
      }
      if (avatar && avatar.length > 700000) {
        return res.status(400).json({ error: "Image too large. Please use an image under 500KB." });
      }
      user.avatar = avatar;
    }

    // Only admins can update department
    if (department && req.user.role === "admin") {
      user.department = department;
    }

    await user.save();
    const { password, ...userObj } = user.toObject();
    res.json({ message: "Profile updated.", user: userObj });
  } catch (err) {
    console.error("PUT /profile error:", err);
    res.status(500).json({ error: "Failed to update profile." });
  }
});

// ── Change Password (authenticated) ──
router.put("/password", authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current and new password are required." });
    }

    if (newPassword.length < 12) {
      return res.status(400).json({ error: "New password must be at least 12 characters." });
    }

    const strength = zxcvbn(newPassword);
    if (strength.score < 2) {
      return res.status(400).json({ error: "New password is too weak." });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: "User not found." });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Current password is incorrect." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password changed successfully." });
  } catch (err) {
    console.error("PUT /password error:", err);
    res.status(500).json({ error: "Failed to change password." });
  }
});

// ── Public: List officers/advisers (admins) ──
router.get("/officers", async (req, res) => {
  try {
    const officers = await User.find({ role: "admin" })
      .select("firstName lastName fullName email department avatar")
      .sort({ lastName: 1 });
    res.json(officers);
  } catch (err) {
    console.error("GET /officers error:", err);
    res.status(500).json({ error: "Failed to fetch officers." });
  }
});

// ── Admin: List All Users ──
router.get("/users", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required." });
    }
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error("GET /users error:", err);
    res.status(500).json({ error: "Failed to fetch users." });
  }
});

// ── Admin: Update User Role/Department ──
router.put("/users/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required." });
    }

    const { role, department } = req.body;
    const updates = {};
    if (role) updates.role = role;
    if (department) updates.department = department;

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).select("-password");
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({ message: "User updated.", user });
  } catch (err) {
    console.error("PUT /users/:id error:", err);
    res.status(500).json({ error: "Failed to update user." });
  }
});

// ── Admin: Delete User ──
router.delete("/users/:id", authenticate, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required." });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({ message: "User deleted." });
  } catch (err) {
    console.error("DELETE /users/:id error:", err);
    res.status(500).json({ error: "Failed to delete user." });
  }
});

// ── Delete own account (authenticated) ──
router.delete("/account", authenticate, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.user.userId);
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({ message: "Account deleted." });
  } catch (err) {
    console.error("DELETE /account error:", err);
    res.status(500).json({ error: "Failed to delete account." });
  }
});

export default router;
