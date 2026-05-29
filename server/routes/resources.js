import express from "express";
import Resource from "../models/Resource.js";
import { authenticate, optionalAuth } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

// ── List resources (member+) ──
router.get("/", authenticate, async (req, res) => {
  try {
    const query = {};
    const user = req.user;

    // Members see member-only + their department resources
    if (user.role === "admin") {
      // Admin sees all
    } else {
      query.$or = [
        { visibility: "member" },
        { department: user.department },
      ];
    }

    if (req.query.department) {
      query.department = req.query.department;
    }

    const resources = await Resource.find(query)
      .populate("uploadedBy", "fullName")
      .sort({ createdAt: -1 });

    res.json(resources);
  } catch (err) {
    console.error("GET /resources error:", err);
    res.status(500).json({ error: "Failed to fetch resources." });
  }
});

// ── Get single resource ──
router.get("/:id", authenticate, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id).populate("uploadedBy", "fullName");
    if (!resource) return res.status(404).json({ error: "Resource not found." });
    res.json(resource);
  } catch (err) {
    console.error("GET /resources/:id error:", err);
    res.status(500).json({ error: "Failed to fetch resource." });
  }
});

// ── Upload resource (admin only) ──
router.post("/", authenticate, authorize("admin"), async (req, res) => {
  try {
    const { title, description, fileName, fileData, fileSize, mimeType, category, visibility, department } = req.body;

    if (!title || !fileName || !fileData || !fileSize || !mimeType) {
      return res.status(400).json({ error: "Title, file name, file data, size, and type are required." });
    }

    // Validate file size (max 10MB)
    if (fileSize > 10 * 1024 * 1024) {
      return res.status(400).json({ error: "File size must be under 10MB." });
    }

    const resource = await Resource.create({
      title,
      description,
      fileName,
      fileData,
      fileSize,
      mimeType,
      category: category || "document",
      visibility: visibility || "member",
      department,
      uploadedBy: req.user.userId,
    });

    res.status(201).json(resource);
  } catch (err) {
    console.error("POST /resources error:", err);
    res.status(500).json({ error: "Failed to upload resource." });
  }
});

// ── Delete resource (admin only) ──
router.delete("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ error: "Resource not found." });
    res.json({ message: "Resource deleted." });
  } catch (err) {
    console.error("DELETE /resources/:id error:", err);
    res.status(500).json({ error: "Failed to delete resource." });
  }
});

export default router;
