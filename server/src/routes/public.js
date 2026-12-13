import { Router } from "express";
import rateLimit from "express-rate-limit";
import prisma from "../lib/prisma.js";
import { optionalUser } from "../middleware/auth.js";

const router = Router();

// Storage for the in-memory server-side cache of public GET responses.
const cacheStore = new Map();

// Server-side cache for public GET endpoints.
// Stores the resolved JSON for `ttlMs` and tags responses with a matching
// Cache-Control so browsers reuse the payload too. Admin writes still appear as
// soon as the TTL expires (defaults: 5 min for content, 60s for products).
function publicCache(ttlMs) {
  return (req, res, next) => {
    const maxAge = Math.max(1, Math.round(ttlMs / 1000));
    if (req.method !== "GET") return next();

    const key = req.originalUrl;
    const hit = cacheStore.get(key);
    if (hit && Date.now() - hit.ts < ttlMs) {
      res.set("Cache-Control", `public, max-age=${maxAge}, stale-while-revalidate=86400`);
      return res.type("json").send(hit.body);
    }

    const json = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        cacheStore.set(key, { ts: Date.now(), body });
      }
      res.set("Cache-Control", `public, max-age=${maxAge}, stale-while-revalidate=86400`);
      return json(body);
    };
    next();
  };
}

// Rate limiters for public forms
const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: "Too many submissions, please try again later" } },
});

const appointmentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { message: "Too many appointment requests. Please try again later." } },
});

function isValidEmail(value) {
  return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function isValidPhone(value) {
  if (typeof value !== "string") return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 && !/^(\d)\1+$/.test(digits);
}

function isHoneypotFilled(value) {
  return typeof value === "string" && value.trim().length > 0;
}

// ─── Categories ───────────────────────────────────────────────

// GET /categories
router.get("/categories", publicCache(5 * 60 * 1000), async (req, res) => {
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
router.get("/categories/:slug", publicCache(5 * 60 * 1000), async (req, res) => {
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

// ─── Testimonials ─────────────────────────────────────────────

// GET /testimonials — only active
router.get("/testimonials", publicCache(5 * 60 * 1000), async (_req, res) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });

    const mapped = testimonials.map((t) => ({
      id: t.id,
      name: t.name,
      location: t.location,
      review: t.review,
      image_url: t.imageUrl,
      sort_order: t.sortOrder,
    }));

    res.json({ success: true, data: mapped, meta: { total: mapped.length } });
  } catch (err) {
    console.error("GET /testimonials error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Blog Posts ───────────────────────────────────────────────

// GET /blogs — published only, with pagination
router.get("/blogs", publicCache(5 * 60 * 1000), async (req, res) => {
  try {
    const { page = "1", limit = "100" } = req.query;
    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [blogs, total] = await Promise.all([
      prisma.blog.findMany({
        where: { status: "published" },
        skip,
        take: limitNum,
        orderBy: { publishedDate: "desc" },
      }),
      prisma.blog.count({ where: { status: "published" } }),
    ]);

    const mapped = blogs.map((b) => ({
      id: b.id,
      title: b.title,
      slug: b.slug,
      excerpt: b.excerpt,
      image_url: b.imageUrl,
      published_date: b.publishedDate,
      meta_title: b.metaTitle,
      meta_description: b.metaDescription,
    }));

    res.json({
      success: true,
      data: mapped,
      meta: { page: pageNum, limit: limitNum, total, total_pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    console.error("GET /blogs error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// GET /blogs/:slug — full blog post
router.get("/blogs/:slug", publicCache(5 * 60 * 1000), async (req, res) => {
  try {
    const blog = await prisma.blog.findUnique({ where: { slug: req.params.slug, status: "published" } });
    if (!blog) return res.status(404).json({ success: false, error: { message: "Blog not found" } });

    res.json({
      success: true,
      data: {
        id: blog.id,
        title: blog.title,
        slug: blog.slug,
        excerpt: blog.excerpt,
        content: blog.content,
        image_url: blog.imageUrl,
        published_date: blog.publishedDate,
        meta_title: blog.metaTitle,
        meta_description: blog.metaDescription,
      },
    });
  } catch (err) {
    console.error("GET /blogs/:slug error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Social Links ─────────────────────────────────────────────

// GET /social-links — only platforms that have a url filled in
router.get("/social-links", publicCache(5 * 60 * 1000), async (_req, res) => {
  try {
    const links = await prisma.socialLink.findMany({
      where: { isActive: true, url: { not: null } },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    const mapped = links
      .filter((l) => l.url && l.url.trim().length > 0)
      .map((l) => ({ platform: l.platform, url: l.url }));
    res.json({ success: true, data: mapped, meta: { total: mapped.length } });
  } catch (err) {
    console.error("GET /social-links error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Videos ───────────────────────────────────────────────────

// GET /videos — active only
router.get("/videos", publicCache(5 * 60 * 1000), async (_req, res) => {
  try {
    const videos = await prisma.video.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    const mapped = videos.map((v) => ({
      id: v.id,
      title: v.title,
      video_type: v.videoType,
      video_url: v.videoUrl,
      cover_image: v.coverImage,
      sort_order: v.sortOrder,
    }));
    res.json({ success: true, data: mapped, meta: { total: mapped.length } });
  } catch (err) {
    console.error("GET /videos error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Founders ────────────────────────────────────────────────

// GET /founders — active only, ordered by sort order
router.get("/founders", publicCache(5 * 60 * 1000), async (_req, res) => {
  try {
    const founders = await prisma.founder.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    const mapped = founders.map((f) => ({
      id: f.id,
      title: f.title,
      name: f.name,
      role: f.role,
      message: f.message,
      image_url: f.imageUrl,
      sort_order: f.sortOrder,
    }));
    res.json({ success: true, data: mapped, meta: { total: mapped.length } });
  } catch (err) {
    console.error("GET /founders error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// GET /fabric-categories — active fabric categories for the Sample Swatches page
router.get("/fabric-categories", publicCache(5 * 60 * 1000), async (_req, res) => {
  try {
    const items = await prisma.fabricCategory.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    const mapped = items.map((f) => ({
      id: f.id,
      title: f.title,
      description: f.description,
      image_url: f.imageUrl,
      sort_order: f.sortOrder,
    }));
    res.json({ success: true, data: mapped, meta: { total: mapped.length } });
  } catch (err) {
    console.error("GET /fabric-categories error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

const defaultBookingSectionImages = {
  topImageUrl: "/collections/artboard3.png",
  leftImageUrl: "/collections/artboard1.png",
  bottomImageUrl: "/collections/artboard2.png",
};

// GET /booking-images ? images for the pre-footer booking section
router.get("/booking-images", async (_req, res) => {
  try {
    const settings = await prisma.bookingSectionImage.findUnique({ where: { id: 1 } });
    const images = settings ?? defaultBookingSectionImages;
    res.set("Cache-Control", "no-store");
    res.json({
      success: true,
      data: {
        top_image_url: images.topImageUrl,
        left_image_url: images.leftImageUrl,
        bottom_image_url: images.bottomImageUrl,
      },
    });
  } catch (err) {
    console.error("GET /booking-images error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// GET /collections — active collections for the home page
//   ?gender=male|female → 6 per-gender Browse Collection mosaics (excludes featured)
//   ?featured=true       → featured collections ("Featured Collections" section)
router.get("/collections", publicCache(5 * 60 * 1000), async (req, res) => {
  try {
    const { gender, featured } = req.query;
    const where = { isActive: true };
    if (featured !== undefined) {
      where.isFeatured = featured === "true" || featured === true;
      if (gender) where.gender = gender;
    } else {
      where.isFeatured = false;
      if (gender) where.gender = gender;
    }

    const items = await prisma.collection.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    const mapped = items.map((c) => ({
      id: c.id,
      name: c.name,
      gender: c.gender,
      image_url: c.imageUrl,
      sort_order: c.sortOrder,
      is_featured: c.isFeatured,
    }));
    res.json({ success: true, data: mapped, meta: { total: mapped.length } });
  } catch (err) {
    console.error("GET /collections error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Products ─────────────────────────────────────────────────
// GET /products — only active products
router.get("/products", publicCache(60 * 1000), async (req, res) => {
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

// Preserve the old tagline-based product URLs by resolving them to the new
// name-based slugs. The product response then exposes its canonical slug so
// the frontend can replace the old address in the browser.
const legacyProductSlugAliases = new Map([
  ["Everything it touches turns to gold.", "the-midas-bandhgala"],
  ["A statement in simplicity.", "the-blanc-suit"],
  ["Soft in colour. Sharp in character.", "the-opaline-jacket"],
  ["Tagline: Tradition, with a modern edge.", "the-sage-line-jacket"],
  ["A little vintage. A lot of character.", "the-evergreen-jacket"],
  ["Classic tailoring. Contemporary authority.", "the-mayfair-suit"],
  ["A statement of effortless sophistication.", "the-monaco-suit"],
  ["Quiet luxury. Unmistakable presence.", "the-sterling-blazer"],
  ["Rich in colour. Effortless in character.", "the-merlot-suit"],
  ["Regal by tradition. Refined by design", "the-sage-royale-bandhgala"],
  ["Rooted in heritage. Tailored for the future.", "the-modern-heir-bandhgala"],
  ["A modern twist on timeless tradition", "the-blush-accord-jacket"],
  ["Defined by detail. Distinguished by design.", "the-rose-contour-bandhgala"],
  ["An unconventional take on timeless elegance.", "the-bordeaux-statement-suit"],
  ["Timeless tailoring. Modern authority.", "the-espresso-suit"],
  ["Tailored confidence, effortlessly worn.", "the-sienna-set"],
]);

// GET /products/:slug — full detail, only active
router.get("/products/:slug", publicCache(60 * 1000), async (req, res) => {
  try {
    const requestedSlug = req.params.slug;
    const canonicalSlug = legacyProductSlugAliases.get(requestedSlug)
      || legacyProductSlugAliases.get(requestedSlug.replace(/[.]+$/, ""))
      || legacyProductSlugAliases.get(`${requestedSlug}.`)
      || requestedSlug;
    const product = await prisma.product.findUnique({
      where: { slug: canonicalSlug, status: "active" },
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
        size_chart: product.sizeChart,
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
router.post("/enquiries", appointmentLimiter, formLimiter, async (req, res) => {
  try {
    const { name, email, contactNumber, budget, appointmentMode, service, preferredDate, preferredTime, message, acceptedTerms, website } = req.body;

    // Quietly accept and discard submissions caught by the hidden honeypot.
    if (isHoneypotFilled(website)) {
      return res.status(201).json({ success: true, data: { id: 0, reference: "APT-RECEIVED" } });
    }

    // Server-side validation
    const errors = [];
    if (!name || typeof name !== "string" || name.trim().length < 2) errors.push("Name is required (min 2 chars)");
    if (!isValidEmail(email)) errors.push("Valid email is required");
    if (!isValidPhone(contactNumber)) errors.push("Enter a valid phone number with 10 to 15 digits");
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

// POST /orders — works for guests; attaches to the account when a user token is sent
router.post("/orders", formLimiter, optionalUser, async (req, res) => {
  try {
    const { firstName, lastName, email, contactNumber, address, tailoringFor, interestedIn, colors, patterns, message, website } = req.body;

    if (isHoneypotFilled(website)) {
      return res.status(201).json({ success: true, data: { id: 0, reference: "ORD-RECEIVED" } });
    }

    const errors = [];
    if (!firstName || firstName.trim().length < 1) errors.push("First name is required");
    if (!isValidEmail(email)) errors.push("Valid email is required");
    if (!isValidPhone(contactNumber)) errors.push("Enter a valid phone number with 10 to 15 digits");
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
        userId: req.user?.id || null,
      },
    });

    res.status(201).json({ success: true, data: { id: order.id, reference: `ORD-${order.id}` } });
  } catch (err) {
    console.error("POST /orders error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Checkout ────────────────────────────────────────────────

// POST /orders/checkout — guest checkout allowed; logged-in customers get order tracking
router.post("/orders/checkout", formLimiter, optionalUser, async (req, res) => {
  try {
    const { firstName, lastName, email, contactNumber, address, message, items, website } = req.body;

    if (isHoneypotFilled(website)) {
      return res.status(201).json({ success: true, data: { id: 0, reference: "ORD-RECEIVED" } });
    }

    const errors = [];
    if (!firstName || firstName.trim().length < 1) errors.push("First name is required");
    if (!isValidEmail(email)) errors.push("Valid email is required");
    if (!isValidPhone(contactNumber)) errors.push("Enter a valid phone number with 10 to 15 digits");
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
          userId: req.user?.id || null,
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
