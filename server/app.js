import "dotenv/config";
import express from "express";
import cors from "cors";
import dns from "dns";
import path from "path";
import { fileURLToPath } from "url";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import helmet from "helmet";
import connectDB from "./config/db.js";
import { sanitizeBody } from "./middleware/sanitize.js";
import { validateContentType } from "./middleware/validateContentType.js";

dns.setServers(["1.1.1.1", "1.0.0.1"]);
import authRoutes from "./routes/auth.js";
import eventRoutes from "./routes/events.js";
import contactRoutes from "./routes/contact.js";
import announcementRoutes from "./routes/announcements.js";
import departmentRoutes from "./routes/departments.js";
import resourceRoutes from "./routes/resources.js";
import projectRoutes from "./routes/projects.js";
import contentRoutes from "./routes/content.js";
import galleryRoutes from "./routes/gallery.js";
import Department from "./models/Department.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

connectDB();

// ── Seed departments ──
async function seedDepartments() {
  const departments = [
    { name: "None", description: "Unassigned department" },
    { name: "Innovations", description: "Research, development, and technological innovation" },
    { name: "Communications", description: "Public relations, media, and internal communications" },
    { name: "Finance", description: "Budgeting, funding, and financial oversight" },
    { name: "Administrative", description: "Operations, logistics, and organizational management" },
    { name: "Marketing", description: "Branding, outreach, and promotional activities" },
    { name: "Human Resource", description: "Member recruitment, training, and welfare" },
    { name: "Logistics", description: "Events coordination, supplies, and infrastructure" },
  ];
  for (const dept of departments) {
    await Department.findOneAndUpdate({ name: dept.name }, dept, { upsert: true });
  }
  console.log("Departments seeded.");
}
seedDepartments().catch(err => console.error("Department seeding error:", err.message));

// ── Security headers ──
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
      imgSrc: ["'self'", "data:", "https:", "https://dummyimage.com"],
      connectSrc: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// ── CORS ──
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
  : ["http://localhost:5173", "http://localhost:3001"];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
}));

// ── Content-Type validation (before body parsers) ──
app.use(validateContentType);

// ── Body parsing with size limits ──
app.use(express.json({ limit: "12mb" }));
app.use(express.urlencoded({ extended: false, limit: "12mb" }));

// ── Input sanitization ──
app.use(sanitizeBody);

// ── Logging ──
app.use(morgan("dev"));

// ── Request size guard ──
app.use((req, res, next) => {
  if (req.headers["content-length"] && parseInt(req.headers["content-length"]) > 12582912) {
    return res.status(413).json({ error: "Request body too large." });
  }
  next();
});

// ── Rate limiters ──
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again later." },
});

const contactLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages. Slow down." },
});

const eventsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests." },
});

const contentLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests." },
});

// ── API routes ──
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/contact", contactLimiter, contactRoutes);
app.use("/api/events", eventsLimiter, eventRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/content", contentLimiter, contentRoutes);
app.use("/api/gallery", contentLimiter, galleryRoutes);

// ── Production: serve built client ──
if (process.env.NODE_ENV === "production") {
  const clientDist = path.join(__dirname, "..", "client", "dist");
  app.use(express.static(clientDist));
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
} else {
  app.use(express.static(path.join(__dirname, "..", "client")));
}

// ── Global error handler ──
app.use((err, req, res, _next) => {
  console.error("Unhandled error:", err);

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message).join("; ");
    return res.status(400).json({ error: `Validation failed: ${messages}` });
  }

  // Mongoose cast error (e.g. invalid ObjectId)
  if (err.name === "CastError") {
    return res.status(400).json({ error: `Invalid ${err.path}: "${err.value}" is not a valid format.` });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(409).json({ error: `Duplicate ${field}. This ${field} is already taken.` });
  }

  // JSON parse error (malformed body)
  if (err.type === "entity.parse.failed" || err.status === 400) {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }

  // CORS error
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ error: "Origin not allowed by CORS." });
  }

  // Fallback
  res.status(500).json({ error: "Internal server error." });
});

export default app;
