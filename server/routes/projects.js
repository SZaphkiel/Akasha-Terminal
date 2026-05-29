import express from "express";
import Project from "../models/Project.js";
import { authenticate, optionalAuth } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

// ── Public/Member: List projects ──
router.get("/", optionalAuth, async (req, res) => {
  try {
    const query = {};

    // Guests see only public projects
    if (!req.user) {
      query.visibility = "public";
    } else if (req.user.role !== "admin") {
      // Members see public + member-only
      query.$or = [{ visibility: "public" }, { visibility: "member" }];
    }

    if (req.query.department) {
      query.department = req.query.department;
    }

    if (req.query.status) {
      query.status = req.query.status;
    }

    const projects = await Project.find(query).sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    console.error("GET /projects error:", err);
    res.status(500).json({ error: "Failed to fetch projects." });
  }
});

// ── Get single project (with visibility filter) ──
router.get("/:id", optionalAuth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found." });

    if (project.visibility === "public") {
      return res.json(project);
    }
    if (!req.user) {
      return res.status(404).json({ error: "Project not found." });
    }
    if (req.user.role === "admin") {
      return res.json(project);
    }
    if (project.visibility === "member") {
      return res.json(project);
    }

    return res.status(404).json({ error: "Project not found." });
  } catch (err) {
    console.error("GET /projects/:id error:", err);
    res.status(500).json({ error: "Failed to fetch project." });
  }
});

// ── Admin: Create project ──
router.post("/", authenticate, authorize("admin"), async (req, res) => {
  try {
    const { title, description, status, category, startDate, endDate, lead, department, visibility } = req.body;

    if (!title) return res.status(400).json({ error: "Project title is required." });

    const project = await Project.create({
      title,
      description,
      status: status || "planning",
      category,
      startDate,
      endDate,
      lead,
      department,
      visibility: visibility || "public",
      createdBy: req.user.userId,
    });

    res.status(201).json(project);
  } catch (err) {
    console.error("POST /projects error:", err);
    res.status(500).json({ error: "Failed to create project." });
  }
});

// ── Admin: Update project ──
router.put("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!project) return res.status(404).json({ error: "Project not found." });
    res.json(project);
  } catch (err) {
    console.error("PUT /projects/:id error:", err);
    res.status(500).json({ error: "Failed to update project." });
  }
});

// ── Admin: Delete project ──
router.delete("/:id", authenticate, authorize("admin"), async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ error: "Project not found." });
    res.json({ message: "Project deleted." });
  } catch (err) {
    console.error("DELETE /projects/:id error:", err);
    res.status(500).json({ error: "Failed to delete project." });
  }
});

export default router;
