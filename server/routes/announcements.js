import express from "express";
import Announcement from "../models/Announcement.js";
import { authenticate, optionalAuth } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

// ── Public: List announcements (with optional auth for visibility filtering) ──
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { visibility, type } = req.query;
    let filter = {};

    if (type) filter.type = type;

    // Filter by visibility based on auth status
    if (!req.user) {
      filter.visibility = "public";
    } else if (req.user.role === "admin") {
      // admin sees everything
    } else {
      filter.$or = [
        { visibility: "public" },
        { visibility: "member" },
        { visibility: "department", department: req.user.department },
      ];
    }

    if (visibility) filter.visibility = visibility;

    const announcements = await Announcement.find(filter).sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) {
    console.error("GET /announcements error:", err);
    res.status(500).json({ error: "Failed to fetch announcements." });
  }
});

// ── Get single announcement (with visibility filter) ──
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ error: "Announcement not found." });

    if (announcement.visibility === "public") {
      return res.json(announcement);
    }
    if (!req.user) {
      return res.status(404).json({ error: "Announcement not found." });
    }
    if (req.user.role === "admin") {
      return res.json(announcement);
    }
    if (announcement.visibility === "member") {
      return res.json(announcement);
    }
    if (announcement.visibility === "department" && announcement.department === req.user.department) {
      return res.json(announcement);
    }

    return res.status(404).json({ error: "Announcement not found." });
  } catch (err) {
    console.error("GET /announcements/:id error:", err);
    res.status(500).json({ error: "Failed to fetch announcement." });
  }
});

// ── Admin: Create announcement ──
router.post("/", authenticate, authorize("admin"), async (req, res) => {
  try {
    const { title, details, type, link, visibility, department } = req.body;

    if (!title || !type) {
      return res.status(400).json({ error: "Title and type are required." });
    }

    const announcement = await Announcement.create({
      title, details, type, link, visibility, department,
      createdBy: req.user.userId,
    });
    res.status(201).json(announcement);
  } catch (err) {
    console.error("POST /announcements error:", err);
    res.status(500).json({ error: "Failed to create announcement." });
  }
});

// ── Admin: Update announcement ──
router.put("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!announcement) return res.status(404).json({ error: "Announcement not found." });
    res.json(announcement);
  } catch (err) {
    console.error("PUT /announcements/:id error:", err);
    res.status(500).json({ error: "Failed to update announcement." });
  }
});

// ── Admin: Delete announcement ──
router.delete("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) return res.status(404).json({ error: "Announcement not found." });
    res.json({ message: "Announcement deleted." });
  } catch (err) {
    console.error("DELETE /announcements/:id error:", err);
    res.status(500).json({ error: "Failed to delete announcement." });
  }
});

export default router;
