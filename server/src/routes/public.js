import { Router } from "express";
import rateLimit from "express-rate-limit";
import prisma from "../lib/prisma.js";

const router = Router();

// Rate limiters for public forms
const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, error: { message: "Too many submissions, please try again later" } },
});

// ─── Categories ───────────────────────────────────────────────

// GET /categories
router.get("/categories", async (req, res) => {
  try {
    const { gender, parent_id, page = "1", limit = "100" } = req.query;
    const where = {};
    if (gender) where.gender = gender;
    if (parent_id !== undefined) where.parentId = parent_id === "null" ? null : Number(parent_id);

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { name: "asc" },
      }),
      prisma.category.count({ where }),
    ]);

    const mapped = categories.map((c) => ({
      id: c.id,
      parent_id: c.parentId,
      name: c.name,
      slug: c.slug,
      image_url: c.imageUrl,
      gender: c.gender,
    }));

    res.json({
      success: true,
      data: mapped,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        total_pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error("GET /categories error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// GET /categories/:slug
router.get("/categories/:slug", async (req, res) => {
  try {
    const category = await prisma.category.findUnique({ where: { slug: req.params.slug } });
    if (!category) return res.status(404).json({ success: false, error: { message: "Category not found" } });
    res.json({
      success: true,
      data: {
        id: category.id,
        parent_id: category.parentId,
        name: category.name,
        slug: category.slug,
        image_url: category.imageUrl,
        gender: category.gender,
      },
    });
  } catch (err) {
    console.error("GET /categories/:slug error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Products ─────────────────────────────────────────────────

// GET /products — only active products
router.get("/products", async (req, res) => {
  try {
    const { category_id, category_slug, gender, page = "1", limit = "100" } = req.query;
    const where = { status: "active" };
    if (gender) where.gender = gender;
    if (category_id) where.categoryId = Number(category_id);
    if (category_slug) where.category = { slug: category_slug };

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
        },
      }),
      prisma.product.count({ where }),
    ]);

    const mapped = products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      image_url: p.images[0]?.imageUrl || null,
      gender: p.gender,
      category_id: p.categoryId,
      price: Number(p.price),
      currency: p.currency,
    }));

    res.json({
      success: true,
      data: mapped,
      meta: { page: pageNum, limit: limitNum, total, total_pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    console.error("GET /products error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// GET /products/:slug — full detail, only active
router.get("/products/:slug", async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug, status: "active" },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        colors: true,
        sizes: true,
        subCategories: { select: { categoryId: true } },
        category: { select: { id: true, name: true, slug: true, gender: true } },
      },
    });

    if (!product) {
      return res.status(404).json({ success: false, error: { message: "Product not found" } });
    }

    res.json({
      success: true,
      data: {
        id: product.id,
        sku: product.sku,
        name: product.name,
        slug: product.slug,
        gender: product.gender,
        category_id: product.categoryId,
        category: product.category,
        price: Number(product.price),
        currency: product.currency,
        description: product.description,
        materials: product.materials,
        details: product.details,
        packaging: product.packaging,
        inventory_mode: product.inventoryMode,
        stock_quantity: product.stockQuantity,
        images: product.images.map((i) => ({ id: i.id, image_url: i.imageUrl, sort_order: i.sortOrder })),
        colors: product.colors.map((c) => ({ id: c.id, name: c.name, code: c.code, image_url: c.imageUrl, is_default: c.isDefault })),
        sizes: product.sizes.map((s) => ({ id: s.id, size_label: s.sizeLabel, is_available: s.isAvailable })),
        sub_category_ids: product.subCategories.map((sc) => sc.categoryId),
      },
    });
  } catch (err) {
    console.error("GET /products/:slug error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Enquiries ────────────────────────────────────────────────

// POST /enquiries
router.post("/enquiries", formLimiter, async (req, res) => {
  try {
    const { name, email, contactNumber, budget, appointmentMode, service, preferredDate, preferredTime, message, acceptedTerms } = req.body;

    // Server-side validation
    const errors = [];
    if (!name || typeof name !== "string" || name.trim().length < 2) errors.push("Name is required (min 2 chars)");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Valid email is required");
    if (!contactNumber || contactNumber.trim().length < 5) errors.push("Contact number is required");
    if (!budget || budget.trim().length < 1) errors.push("Budget is required");
    if (!appointmentMode || !["walk-in", "online"].includes(appointmentMode)) errors.push("Appointment mode must be 'walk-in' or 'online'");
    if (!service || service.trim().length < 1) errors.push("Service is required");
    if (!message || message.trim().length < 1) errors.push("Message is required");
    if (acceptedTerms !== true) errors.push("You must accept the terms and conditions");

    if (errors.length > 0) {
      return res.status(400).json({ success: false, error: { message: errors.join("; ") } });
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        contactNumber: contactNumber.trim(),
        budget: budget.trim(),
        appointmentMode,
        service: service.trim(),
        preferredDate: preferredDate || null,
        preferredTime: preferredTime || null,
        message: message.trim(),
        acceptedTerms: true,
      },
    });

    res.status(201).json({ success: true, data: { id: enquiry.id, reference: `APT-${enquiry.id}` } });
  } catch (err) {
    console.error("POST /enquiries error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Orders ───────────────────────────────────────────────────

// POST /orders
router.post("/orders", formLimiter, async (req, res) => {
  try {
    const { firstName, lastName, email, contactNumber, address, tailoringFor, interestedIn, colors, patterns, message } = req.body;

    const errors = [];
    if (!firstName || firstName.trim().length < 1) errors.push("First name is required");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Valid email is required");
    if (!contactNumber || contactNumber.trim().length < 5) errors.push("Contact number is required");
    if (!address || address.trim().length < 5) errors.push("Address is required");
    if (!tailoringFor || !Array.isArray(tailoringFor) || tailoringFor.length === 0) errors.push("At least one tailoring option is required");
    if (!interestedIn || !Array.isArray(interestedIn) || interestedIn.length === 0) errors.push("At least one interest is required");
    if (!colors || !Array.isArray(colors) || colors.length === 0) errors.push("At least one color is required");
    if (!patterns || !Array.isArray(patterns) || patterns.length === 0) errors.push("At least one pattern is required");
    if (!message || message.trim().length < 1) errors.push("Message is required");

    if (errors.length > 0) {
      return res.status(400).json({ success: false, error: { message: errors.join("; ") } });
    }

    const order = await prisma.order.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName?.trim() || "",
        email: email.trim().toLowerCase(),
        contactNumber: contactNumber.trim(),
        address: address.trim(),
        tailoringFor: JSON.stringify(tailoringFor),
        interestedIn: JSON.stringify(interestedIn),
        colors: JSON.stringify(colors),
        patterns: JSON.stringify(patterns),
        message: message.trim(),
      },
    });

    res.status(201).json({ success: true, data: { id: order.id, reference: `ORD-${order.id}` } });
  } catch (err) {
    console.error("POST /orders error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Checkout ────────────────────────────────────────────────

// POST /orders/checkout
router.post("/orders/checkout", formLimiter, async (req, res) => {
  try {
    const { firstName, lastName, email, contactNumber, address, message, items } = req.body;

    const errors = [];
    if (!firstName || firstName.trim().length < 1) errors.push("First name is required");
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Valid email is required");
    if (!contactNumber || contactNumber.trim().length < 5) errors.push("Contact number is required");
    if (!address || address.trim().length < 5) errors.push("Address is required");
    if (!Array.isArray(items) || items.length === 0) errors.push("At least one item is required");

    if (errors.length > 0) {
      return res.status(400).json({ success: false, error: { message: errors.join("; ") } });
    }

    // Validate each item against the database
    const productIds = items.map((i) => i.productId).filter(Boolean);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    const orderItems = [];
    let computedTotal = 0;

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return res.status(400).json({
          success: false,
          error: { message: `Product with id ${item.productId} not found` },
        });
      }

      // Always use server-side price
      const unitPrice = Number(product.price);
      const quantity = Math.max(1, Math.min(99, Number(item.quantity) || 1));
      const lineTotal = unitPrice * quantity;

      // Stock validation for tracked products
      if (product.inventoryMode === "tracked") {
        const available = product.stockQuantity ?? 0;
        if (quantity > available) {
          return res.status(409).json({
            success: false,
            error: {
              message: `Insufficient stock for "${product.name}". Available: ${available}, requested: ${quantity}.`,
              item: { productId: product.id, productName: product.name, available, requested: quantity },
            },
          });
        }
      }

      orderItems.push({
        productId: product.id,
        productName: product.name,
        colorName: item.colorName || null,
        sizeLabel: item.sizeLabel || null,
        unitPrice,
        quantity,
        lineTotal,
      });

      computedTotal += lineTotal;
    }

    // Create order + order items + decrement stock in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Decrement stock for tracked products
      for (const item of orderItems) {
        if (item.productId) {
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (prod && prod.inventoryMode === "tracked") {
            await tx.product.update({
              where: { id: item.productId },
              data: { stockQuantity: { decrement: item.quantity } },
            });
          }
        }
      }

      return tx.order.create({
        data: {
          firstName: firstName.trim(),
          lastName: lastName?.trim() || "",
          email: email.trim().toLowerCase(),
          contactNumber: contactNumber.trim(),
          address: address.trim(),
          message: message?.trim() || "",
          source: "cart_checkout",
          price: computedTotal,
          tailoringFor: [],
          interestedIn: [],
          colors: [],
          patterns: [],
          items: {
            create: orderItems.map((oi) => ({
              productId: oi.productId,
              productName: oi.productName,
              colorName: oi.colorName,
              sizeLabel: oi.sizeLabel,
              unitPrice: oi.unitPrice,
              quantity: oi.quantity,
              lineTotal: oi.lineTotal,
            })),
          },
        },
        include: { items: true },
      });
    }).catch((txErr) => {
      console.error("Transaction error details:", txErr);
      throw txErr;
    });

    res.status(201).json({
      success: true,
      data: { id: order.id, reference: `ORD-${order.id}` },
    });
  } catch (err) {
    console.error("POST /orders/checkout error:", err);
    const msg = typeof err?.message === "string" ? err.message : (err?.toString?.() || "Internal server error");
    try { res.status(500).json({ success: false, error: { message: msg } }); } catch { res.status(500).send(msg); }
  }
});

export default router;