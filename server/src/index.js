import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import paymentRoutes from "./routes/payments.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;
// Nginx is the single trusted reverse proxy in front of Express. This lets
// rate limiters key requests by the real client IP from X-Forwarded-For.
app.set("trust proxy", 1);

// Middleware
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:4173",
  "https://groverbespokeindia.com",
  "https://www.groverbespokeindia.com",
];
app.use(cors({ origin: (origin, callback) => {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  callback(new Error("Not allowed by CORS"));
}, credentials: true }));
app.use(express.json({
  limit: "10mb",
  verify: (req, _res, buffer) => {
    if (req.originalUrl.startsWith("/api/v1/webhooks/razorpay")) {
      req.rawBody = Buffer.from(buffer);
    }
  },
}));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images with long-lived cache headers
// Uploaded files get unique timestamped filenames, so by the time the browser
// re-requests a URL, either the same file (cached) or a brand new URL resolves.
// Media files are the heaviest assets on the page, so caching them removes the
// need to re-download on every visit.
const mediaCacheHeaders = (res, filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  const isCacheable = [
    ".mp4", ".webm", ".ogg", ".mov", ".m4v", ".m4a", ".mp3",
    ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".avif",
  ].includes(ext);
  if (isCacheable) {
    res.setHeader("Cache-Control", "public, max-age=31536000, stale-while-revalidate=86400");
  }
};
app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", "uploads"), {
    etag: true,
    lastModified: true,
    setHeaders: mediaCacheHeaders,
  })
);

// API v1 routes
app.use("/api/v1", publicRoutes);
app.use("/api/v1/admin", authRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1", paymentRoutes);

// Health check
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err?.stack || err?.message || "Unknown error");
  res.status(500).json({ success: false, error: { message: "Internal server error" } });
});

const server = app.listen(PORT, () => {
  console.log(`Grover Bespoke API running on http://localhost:${PORT}`);
});
server.requestTimeout = 600000; // 10 minutes for large video uploads
