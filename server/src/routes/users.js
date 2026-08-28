import { Router } from "express";
import bcrypt from "bcrypt";
import crypto from "crypto";
import prisma from "../lib/prisma.js";
import { requireUser } from "../middleware/auth.js";
import jwt from "jsonwebtoken";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, phone: user.phone };
}

// POST /users/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({ success: false, error: { message: "Name is required (min 2 chars)" } });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: { message: "Valid email is required" } });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, error: { message: "Password must be at least 6 characters" } });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (existing) {
      return res.status(409).json({ success: false, error: { message: "An account with this email already exists. Please sign in." } });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        passwordHash,
        phone: phone?.trim() || null,
      },
    });

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: "user", type: "user" },
      JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.status(201).json({
      success: true,
      data: { token, user: publicUser(user) },
    });
  } catch (err) {
    console.error("POST /users/register error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// POST /users/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: { message: "Email and password are required" } });
    }

    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user) {
      return res.status(401).json({ success: false, error: { message: "Invalid email or password" } });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, error: { message: "Invalid email or password" } });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: "user", type: "user" },
      JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.json({
      success: true,
      data: { token, user: publicUser(user) },
    });
  } catch (err) {
    console.error("POST /users/login error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Forgot / Reset password ─────────────────────────────────
// No SMTP is configured, so the one-time reset link is returned inline
// (in-app delivery). Swap the `return link` for a real send later if email is added.

// POST /users/forgot-password — body: { email }
router.post("/forgot-password", async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: { message: "Please enter a valid email address" } });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, error: { message: "No account found with that email address" } });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const link = `${req.protocol}://${req.get("host")}/account?reset=${token}`;

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: token,
        resetTokenExpiry: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    });

    res.json({ success: true, data: { reset_token: token, reset_link: link, expires_in: RESET_TOKEN_TTL_MS / 1000 } });
  } catch (err) {
    console.error("POST /users/forgot-password error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// POST /users/reset-password — body: { token, password }
router.post("/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ success: false, error: { message: "Reset token and new password are required" } });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, error: { message: "Password must be at least 6 characters" } });
    }

    const user = await prisma.user.findFirst({ where: { resetToken: token } });
    if (!user || !user.resetTokenExpiry || user.resetTokenExpiry.getTime() < Date.now()) {
      return res.status(400).json({ success: false, error: { message: "This reset link is invalid or has expired" } });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, resetToken: null, resetTokenExpiry: null },
    });

    res.json({ success: true, data: { message: "Password updated. You can now sign in." } });
  } catch (err) {
    console.error("POST /users/reset-password error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Authenticated customer area ──────────────────────────────

// GET /users/me
router.get("/me", requireUser, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, phone: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ success: false, error: { message: "Account not found" } });

    const [orderCount, totalSpent] = await Promise.all([
      prisma.order.count({ where: { userId: user.id } }),
      prisma.order.aggregate({ where: { userId: user.id }, _sum: { price: true } }),
    ]);

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        created_at: user.createdAt,
        total_orders: orderCount,
        total_spent: Number(totalSpent._sum.price || 0),
      },
    });
  } catch (err) {
    console.error("GET /users/me error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// GET /users/me/orders — order history for the logged-in customer
router.get("/me/orders", requireUser, async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      include: { items: { orderBy: { id: "asc" } } },
    });

    const mapped = orders.map((o) => ({
      id: o.id,
      reference: `ORD-${o.id}`,
      status: o.status,
      source: o.source,
      price: o.price ? Number(o.price) : null,
      address: o.address,
      message: o.message,
      tailoring_for: o.tailoringFor,
      interested_in: o.interestedIn,
      colors: o.colors,
      patterns: o.patterns,
      items: o.items.map((i) => ({
        product_name: i.productName,
        color_name: i.colorName,
        size_label: i.sizeLabel,
        unit_price: Number(i.unitPrice),
        quantity: i.quantity,
        line_total: Number(i.lineTotal),
      })),
      created_at: o.createdAt,
    }));

    res.json({ success: true, data: mapped, meta: { total: orders.length } });
  } catch (err) {
    console.error("GET /users/me/orders error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

export default router;
