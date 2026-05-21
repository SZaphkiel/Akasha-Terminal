import cors from "cors";
import "dotenv/config"; // Loads environment variables from .env file into process.env
import express from "express";
import helmet from "helmet";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

// Local application routes
import contactRoutes from "./routes/contact.js";
import authRoutes from "./routes/auth.js";

// APP CONFIGURATION & CONSTANTS
const app = express();
const PORT = process.env.PORT ?? 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// MIDDLEWARE CONFIGURATION
// --- Security Headers ---
app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        "default-src": ["'self'"],
        "script-src": ["'self'", "https://kit.fontawesome.com", "https://ka-f.fontawesome.com"],
        "style-src": [
          "'self'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com",
          // Note: 'unsafe-inline' weakens CSP protection against XSS. 
          // Consider removing this and using nonces/hashes in production if possible.
          "'unsafe-inline'", 
        ],
        "connect-src": ["'self'", "https://ka-f.fontawesome.com"],
        "font-src": ["'self'", "https://fonts.gstatic.com", "https://ka-f.fontawesome.com", "https://cdnjs.cloudflare.com", "data:"],
        "img-src": ["'self'", "https://dummyimage.com"],
      },
    },
}));

// --- Cross-Origin Resource Sharing ---
// Note: app.use(cors()) with no options allows all origins. 
// In a production environment, you should restrict this: cors({ origin: 'https://yourdomain.com' })
app.use(cors());

// --- Request Parsing ---
// Parse incoming JSON payloads
app.use(express.json());

// Parse URL-encoded payloads (forms)
app.use(express.urlencoded({ extended: true }));

// --- Static File Serving ---
// Serve static assets from the 'public' directory (one level up from current dirname)
app.use(express.static(path.join(__dirname, "..", "public")));

// Rate limiting for auth endpoints
app.use(
  "/api/auth",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: { success: false, message: "Too many attempts, try again later" },
  }),
);

app.use(cookieParser());

// --- API Routes ---
app.use("/api", contactRoutes);
app.use("/api/auth", authRoutes);

// DATABASE & SERVER INITIALIZATION (ASYNC/AWAIT)
const startServer = async () => {
  try {
    // Await the Mongoose connection before proceeding
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Start listening for Express requests only after DB is connected
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    // If the database connection fails, log the error and kill the process
    console.error("MongoDB connection error:", error);
    process.exit(1); // Exit with failure code
  }
};

// Execute the initialization function
startServer();
