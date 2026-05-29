import express from "express";
import Content from "../models/Content.js";
import { authenticate } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

// ── Public: Get content by key ──
router.get("/:key", async (req, res) => {
  try {
    const content = await Content.findOne({ key: req.params.key });
    if (!content) return res.json({ key: req.params.key, value: "" });
    res.json(content);
  } catch (err) {
    console.error("GET /content/:key error:", err);
    res.status(500).json({ error: "Failed to fetch content." });
  }
});

// ── Public: Get multiple content keys ──
router.post("/bulk", async (req, res) => {
  try {
    const { keys } = req.body;
    if (!Array.isArray(keys)) return res.status(400).json({ error: "Keys array required." });

    const contents = await Content.find({ key: { $in: keys } });
    const result = {};
    keys.forEach(key => {
      const found = contents.find(c => c.key === key);
      result[key] = found ? found.value : "";
    });
    res.json(result);
  } catch (err) {
    console.error("POST /content/bulk error:", err);
    res.status(500).json({ error: "Failed to fetch content." });
  }
});

// ── Admin: Set content ──
router.put("/:key", authenticate, authorize("admin"), async (req, res) => {
  try {
    const { value } = req.body;
    const content = await Content.findOneAndUpdate(
      { key: req.params.key },
      { value: value || "", updatedAt: new Date() },
      { new: true, upsert: true }
    );
    res.json(content);
  } catch (err) {
    console.error("PUT /content/:key error:", err);
    res.status(500).json({ error: "Failed to update content." });
  }
});

// ── Admin: List all content ──
router.get("/", authenticate, authorize("admin"), async (req, res) => {
  try {
    const contents = await Content.find().sort({ key: 1 });
    res.json(contents);
  } catch (err) {
    console.error("GET /content error:", err);
    res.status(500).json({ error: "Failed to fetch content." });
  }
});

export default router;
