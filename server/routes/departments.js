import express from "express";
import Department from "../models/Department.js";
import { authenticate } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

// ── Public: List departments ──
router.get("/", async (req, res) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.json(departments);
  } catch (err) {
    console.error("GET /departments error:", err);
    res.status(500).json({ error: "Failed to fetch departments." });
  }
});

// ── Get single department ──
router.get("/:id", async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) return res.status(404).json({ error: "Department not found." });
    res.json(department);
  } catch (err) {
    console.error("GET /departments/:id error:", err);
    res.status(500).json({ error: "Failed to fetch department." });
  }
});

// ── Admin: Create department ──
router.post("/", authenticate, authorize("admin"), async (req, res) => {
  try {
    const { name, description, head } = req.body;
    if (!name) return res.status(400).json({ error: "Department name is required." });

    const exists = await Department.findOne({ name });
    if (exists) return res.status(409).json({ error: "Department already exists." });

    const department = await Department.create({ name, description, head });
    res.status(201).json(department);
  } catch (err) {
    console.error("POST /departments error:", err);
    res.status(500).json({ error: "Failed to create department." });
  }
});

// ── Admin: Update department ──
router.put("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!department) return res.status(404).json({ error: "Department not found." });
    res.json(department);
  } catch (err) {
    console.error("PUT /departments/:id error:", err);
    res.status(500).json({ error: "Failed to update department." });
  }
});

// ── Admin: Delete department ──
router.delete("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);
    if (!department) return res.status(404).json({ error: "Department not found." });
    res.json({ message: "Department deleted." });
  } catch (err) {
    console.error("DELETE /departments/:id error:", err);
    res.status(500).json({ error: "Failed to delete department." });
  }
});

export default router;
