import express from "express";
import Event from "../models/Event.js";
import { authenticate, optionalAuth } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

// ── Public: List events (with optional auth for visibility filtering) ──
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { year, month } = req.query;
    let filter = {};

    if (year && month) {
      const y = parseInt(year);
      const m = parseInt(month) - 1;
      const start = new Date(y, m, 1);
      const end = new Date(y, m + 1, 0, 23, 59, 59);
      filter.date = { $gte: start, $lte: end };
    }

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

    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    console.error("GET /events error:", err);
    res.status(500).json({ error: "Failed to fetch events." });
  }
});

// ── Get single event (with visibility filter) ──
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found." });

    // Check visibility access
    if (event.visibility === "public") {
      return res.json(event);
    }
    if (!req.user) {
      return res.status(404).json({ error: "Event not found." });
    }
    if (req.user.role === "admin") {
      return res.json(event);
    }
    if (event.visibility === "member") {
      return res.json(event);
    }
    if (event.visibility === "department" && event.department === req.user.department) {
      return res.json(event);
    }

    return res.status(404).json({ error: "Event not found." });
  } catch (err) {
    console.error("GET /events/:id error:", err);
    res.status(500).json({ error: "Failed to fetch event." });
  }
});

// ── Admin: Create event ──
router.post("/", authenticate, authorize("admin"), async (req, res) => {
  try {
    const { title, subtitle, details, location, category, date, time, visibility, department, organizer } = req.body;

    if (!title || !category || !date) {
      return res.status(400).json({ error: "Title, category, and date are required." });
    }

    const event = await Event.create({
      title, subtitle, details, location, category,
      date: new Date(date), time, visibility, department, organizer,
      createdBy: req.user.userId,
    });
    res.status(201).json(event);
  } catch (err) {
    console.error("POST /events error:", err);
    res.status(500).json({ error: "Failed to create event." });
  }
});

// ── Admin: Update event ──
router.put("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ error: "Event not found." });
    res.json(event);
  } catch (err) {
    console.error("PUT /events/:id error:", err);
    res.status(500).json({ error: "Failed to update event." });
  }
});

// ── Admin: Delete event ──
router.delete("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found." });
    res.json({ message: "Event deleted." });
  } catch (err) {
    console.error("DELETE /events/:id error:", err);
    res.status(500).json({ error: "Failed to delete event." });
  }
});

export default router;
