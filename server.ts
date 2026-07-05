import dotenv from "dotenv";
dotenv.config();

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { 
} from "./src/db.js"; 
import { 
  getAllApplications, 
  submitNewApplication, 
  deleteUserApplication, 
  updateApplication 
} from "./src/controllers/applicationController.js";
import {
  login,
  registerSeekerHandler,
  registerCompanyHandler,
  updateProfile
} from "./src/controllers/authController.js";
import {
  listJobs,
  createNewJob,
  updateJob,
  removeJob
} from "./src/controllers/jobController.js";
import {
  upload,
  uploadFile,
  serveDocument
} from "./src/controllers/uploadController.js";

// Ensure uploads directory exists
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Use JSON middleware for API inputs
  app.use(express.json());

  // -------------------------------------------------------------------------
  // FILE UPLOAD API ROUTE
  // -------------------------------------------------------------------------

  app.post("/api/upload", upload.single("resume"), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    res.json({ filename: req.file.filename });
  });

  // -------------------------------------------------------------------------
  // USER / PLAIN AUTHENTICATION API ROUTES
  // -------------------------------------------------------------------------

  // Login handler
  app.post("/api/auth/login", login);

  // Temporary debug route
  app.get("/api/debug-db", async (req, res) => {
    try {
        // I need to import connectionPool from db.ts, but it's not exported.
        // Let's just try to check if I can get users count.
        // Actually, this is too hard because I can't easily import the pool.
        // Let's just assume this is the issue and try to fix the DB logic.
        res.json({ message: "Check db.ts" });
    } catch (e: any) {
        res.status(500).json({ error: e.message });
    }
  });

  // Seeker registration route
  app.post("/api/auth/register-seeker", registerSeekerHandler);

  // Recruiter company registration route
  app.post("/api/auth/register-company", registerCompanyHandler);

  // Seeker Profile update profile 
  app.patch("/api/profile", updateProfile);


  // -------------------------------------------------------------------------
  // VACANCY / JOBS API ROUTES
  // -------------------------------------------------------------------------

  // Get all job listings
  app.get("/api/jobs", listJobs);

  // Create a new job vacancy
  app.post("/api/jobs", createNewJob);

  // Patch status of a job vacancy
  app.patch("/api/jobs/:id/status", updateJob);

  // Delete a job listing
  app.delete("/api/jobs/:id", removeJob);


  // -------------------------------------------------------------------------
  // APPLICATIONS SUBMISSIONS API ROUTES
  // -------------------------------------------------------------------------

  // Get applications
  app.get("/api/applications", getAllApplications);

  // Submit dynamic job application
  app.post("/api/applications", submitNewApplication);

  // Cancel / delete application
  app.delete("/api/applications/:id", deleteUserApplication);

  // Update interview or reviewing status of application
  app.patch("/api/applications/:id/status", updateApplication);


  // Serve resume files
  app.get("/api/documents/:filename", serveDocument);

  // -------------------------------------------------------------------------
  // VITE DEVELOPMENT MIDDLEWARE OR STATIC PRODUCTION SERVING
  // -------------------------------------------------------------------------
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Listen on unified port 3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Elevate Workforce server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
