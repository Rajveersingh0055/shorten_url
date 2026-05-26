import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { nanoid } from "nanoid";
import connectDB from "./config/db.js";
import Url from "./models/Url.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// --- Helper: validate URL string ---
const isValidUrl = (value) => {
  try {
    const parsed = new URL(value); // throws if malformed
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

// --- Helper: generate a unique short code (max 5 retries) ---
const generateUniqueCode = async () => {
  const MAX_RETRIES = 5;
  for (let i = 0; i < MAX_RETRIES; i++) {
    const code = nanoid(6);
    const exists = await Url.exists({ shortCode: code });
    if (!exists) return code;
  }
  // Extremely unlikely, but don't loop forever
  throw new Error("Could not generate a unique short code. Please try again.");
};

// -------------------------------------------------------
// POST /api/shorten
// -------------------------------------------------------
app.post("/api/shorten", async (req, res) => {
  try {
    // Guard: body must be an object with originalUrl
    const { originalUrl } = req.body || {};

    // 1. Empty / missing input
    if (!originalUrl || !originalUrl.trim()) {
      return res.status(400).json({ message: "Please provide a URL." });
    }

    const trimmedUrl = originalUrl.trim();

    // 2. Invalid URL format (must start with http:// or https://)
    if (!isValidUrl(trimmedUrl)) {
      return res.status(400).json({
        message: "Invalid URL. Make sure it starts with http:// or https://",
      });
    }

    const baseUrl =
      process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;

    // 3. Check if this URL has already been shortened
    //    If yes, return the existing record — no need to create a new one
    const existing = await Url.findOne({ originalUrl: trimmedUrl });
    if (existing) {
      return res.status(200).json({
        originalUrl: existing.originalUrl,
        shortCode: existing.shortCode,
        shortUrl: `${baseUrl}/${existing.shortCode}`,
      });
    }

    // 4. URL is new — generate a unique short code and save it
    const shortCode = await generateUniqueCode();
    const urlEntry = await Url.create({ originalUrl: trimmedUrl, shortCode });

    return res.status(201).json({
      originalUrl: urlEntry.originalUrl,
      shortCode: urlEntry.shortCode,
      shortUrl: `${baseUrl}/${urlEntry.shortCode}`,
    });
  } catch (error) {
    console.error("Shorten error:", error.message);
    return res
      .status(500)
      .json({ message: "Server error. Please try again later." });
  }
});

// -------------------------------------------------------
// GET /:code  — redirect to original URL
// -------------------------------------------------------
app.get("/:code", async (req, res) => {
  try {
    const { code } = req.params;

    // Guard: code should only contain URL-safe characters
    if (!code || code.length > 20) {
      return res.status(400).json({ message: "Invalid short code." });
    }

    const urlEntry = await Url.findOne({ shortCode: code });

    // Short code not found in database
    if (!urlEntry) {
      return res
        .status(404)
        .json({ message: "This short link does not exist." });
    }

    return res.redirect(urlEntry.originalUrl);
  } catch (error) {
    console.error("Redirect error:", error.message);
    return res
      .status(500)
      .json({ message: "Server error. Please try again later." });
  }
});

// -------------------------------------------------------
// Start server — only after DB connects
// -------------------------------------------------------
connectDB(process.env.MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Startup error:", error.message);
    process.exit(1); // Exit cleanly — don't start with no DB
  });
