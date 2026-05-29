import express from "express";
import Gallery from "../models/Gallery.js";
import { authenticate, optionalAuth } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const DATA_URI_PREFIX = /^data:image\//;
const HTTP_URL = /^https?:\/\/.+/i;

function isValidImageInput(value) {
  if (typeof value !== "string") return false;
  // Must be either a data URI (base64 image) or an HTTP(S) URL
  return DATA_URI_PREFIX.test(value) || HTTP_URL.test(value);
}

const router = express.Router();

// ── Public/Member: List gallery items ──
router.get("/", optionalAuth, async (req, res) => {
  try {
    const query = {};

    // Guests see only public items
    if (!req.user) {
      query.visibility = "public";
    } else if (req.user.role !== "admin") {
      // Members see public + member-only
      query.$or = [{ visibility: "public" }, { visibility: "member" }];
    }

    if (req.query.category) {
      query.category = req.query.category;
    }

    const items = await Gallery.find(query).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    console.error("GET /gallery error:", err);
    res.status(500).json({ error: "Failed to fetch gallery items." });
  }
});

// ── Get single gallery item ──
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Gallery item not found." });

    // Apply visibility filter on single item too
    if (item.visibility === "public") {
      return res.json(item);
    }
    if (item.visibility === "member" && req.user) {
      return res.json(item);
    }
    // Non-admin, non-member, or member trying to access non-visible item
    if (!req.user || (req.user.role !== "admin" && item.visibility !== "public")) {
      return res.status(404).json({ error: "Gallery item not found." });
    }

    res.json(item);
  } catch (err) {
    console.error("GET /gallery/:id error:", err);
    res.status(500).json({ error: "Failed to fetch gallery item." });
  }
});

// ── Admin: Create gallery item ──
router.post("/", authenticate, authorize("admin"), async (req, res) => {
  try {
    const { title, description, image, category, visibility } = req.body;

    if (!title || !image) {
      return res.status(400).json({ error: "Title and image are required." });
    }

    if (!isValidImageInput(image)) {
      return res.status(400).json({
        error: 'Invalid image format. Image must be a valid URL or a base64-encoded data URI (data:image/...).'
      });
    }

    const item = await Gallery.create({
      title,
      description,
      image,
      category,
      visibility: visibility || "public",
      createdBy: req.user.userId,
    });

    res.status(201).json(item);
  } catch (err) {
    console.error("POST /gallery error:", err);
    res.status(500).json({ error: "Failed to create gallery item." });
  }
});

// ── Admin: Update gallery item ──
router.put("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    if (req.body.image !== undefined && !isValidImageInput(req.body.image)) {
      return res.status(400).json({
        error: 'Invalid image format. Image must be a valid URL or a base64-encoded data URI (data:image/...).'
      });
    }
    const item = await Gallery.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ error: "Gallery item not found." });
    res.json(item);
  } catch (err) {
    console.error("PUT /gallery/:id error:", err);
    res.status(500).json({ error: "Failed to update gallery item." });
  }
});

// ── Admin: Delete gallery item ──
router.delete("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const item = await Gallery.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ error: "Gallery item not found." });
    res.json({ message: "Gallery item deleted." });
  } catch (err) {
    console.error("DELETE /gallery/:id error:", err);
    res.status(500).json({ error: "Failed to delete gallery item." });
  }
});

export default router;
