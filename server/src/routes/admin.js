import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import sanitizeHtml from "sanitize-html";
import prisma from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "..", "..", "uploads");
const slugifyProductName = (name) => name
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/(^-|-$)/g, "");
const isValidProductSlug = (slug) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);

// Ensure uploads dir exists
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|svg/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error("Only image files (jpg, png, gif, webp, svg) are allowed"));
  },
});

// Central handler for multer / upload errors -> returns clean JSON
const uploadErrorHandler = (err, _req, res, next) => {
  if (err) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ success: false, error: { message: "File(s) too large. Max size is 10MB per image." } });
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({ success: false, error: { message: "Too many images. Max 10 per upload." } });
    }
    return res.status(400).json({ success: false, error: { message: err.message || "File upload failed" } });
  }
  next();
};

const router = Router();

// All admin routes require auth
router.use(requireAuth);

const allowedRichTags = ["p", "br", "strong", "em", "u", "s", "h3", "h4", "ul", "ol", "li", "a", "img"];
const sanitizeOpts = {
  allowedTags: allowedRichTags,
  allowedAttributes: { a: ["href"], img: ["src", "alt"] },
  allowedSchemes: ["http", "https"],
  disallowedTagsMode: "discard",
};

// ─── Stats ────────────────────────────────────────────────────

router.get("/stats", async (_req, res) => {
  try {
    const [totalProducts, activeProducts, inactiveProducts, totalEnquiries, pendingEnquiries, totalOrders, pendingOrders, lowStockProducts] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { status: "active" } }),
      prisma.product.count({ where: { status: "inactive" } }),
      prisma.enquiry.count(),
      prisma.enquiry.count({ where: { status: "scheduled" } }),
      prisma.order.count(),
      prisma.order.count({ where: { status: "pending" } }),
      prisma.product.count({ where: { inventoryMode: "tracked", stockQuantity: { lte: 5 } } }),
    ]);

    const [recentOrders, recentEnquiries] = await Promise.all([
      prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
      prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    ]);

    res.json({
      success: true,
      data: {
        total_products: totalProducts,
        active_products: activeProducts,
        inactive_products: inactiveProducts,
        low_stock_products: lowStockProducts,
        total_enquiries: totalEnquiries,
        pending_enquiries: pendingEnquiries,
        total_orders: totalOrders,
        pending_orders: pendingOrders,
        recent_orders: recentOrders,
        recent_enquiries: recentEnquiries,
      },
    });
  } catch (err) {
    console.error("GET /admin/stats error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Products ─────────────────────────────────────────────────

// GET /admin/products
router.get("/products", async (req, res) => {
  try {
    const { page = "1", limit = "50", search, status, category_id } = req.query;
    const where = {};
    if (status) where.status = status;
    if (category_id) where.categoryId = Number(category_id);
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
      ];
    }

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
          category: { select: { id: true, name: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    const mapped = products.map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      slug: p.slug,
      gender: p.gender,
      category_id: p.categoryId,
      category_name: p.category?.name || null,
      price: Number(p.price),
      currency: p.currency,
      status: p.status,
      inventory_mode: p.inventoryMode,
      stock_quantity: p.stockQuantity,
      image_url: p.images[0]?.imageUrl || null,
      created_at: p.createdAt,
    }));

    res.json({
      success: true,
      data: mapped,
      meta: { page: pageNum, limit: limitNum, total, total_pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    console.error("GET /admin/products error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// GET /admin/products/:id
router.get("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        colors: true,
        sizes: true,
        subCategories: { select: { categoryId: true } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    if (!product) return res.status(404).json({ success: false, error: { message: "Product not found" } });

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
        status: product.status,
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
    console.error("GET /admin/products/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// POST /admin/products
router.post("/products", async (req, res) => {
  try {
    const { sku, name, slug, gender, category_id, price, currency, description, materials, details, packaging, status, inventory_mode, stock_quantity, size_chart, images, colors, sizes, sub_category_ids } = req.body;

    if (!sku || !name || !gender || price === undefined) {
      return res.status(400).json({ success: false, error: { message: "Missing required fields: sku, name, gender, price" } });
    }
    const productSlug = typeof slug === "string" && slug.trim() ? slug.trim() : slugifyProductName(name);
    if (!isValidProductSlug(productSlug)) {
      return res.status(400).json({ success: false, error: { message: "Slug must contain lowercase letters, numbers, and hyphens only" } });
    }

    // Check unique constraints
    const existingSku = await prisma.product.findUnique({ where: { sku } });
    if (existingSku) return res.status(409).json({ success: false, error: { message: "SKU already exists" } });

    const existingSlug = await prisma.product.findUnique({ where: { slug: productSlug } });
    if (existingSlug) return res.status(409).json({ success: false, error: { message: "Slug already exists" } });

    const product = await prisma.product.create({
      data: {
        sku, name, slug: productSlug, gender,
        categoryId: category_id || null,
        price: Number(price),
        currency: currency || "INR",
        description: description ? sanitizeHtml(description, sanitizeOpts) : null,
        materials: materials ? sanitizeHtml(materials, sanitizeOpts) : null,
        details: details ? sanitizeHtml(details, sanitizeOpts) : null,
        packaging: packaging ? sanitizeHtml(packaging, sanitizeOpts) : null,
        status: status || "active",
        inventoryMode: inventory_mode || "unlimited",
        stockQuantity: inventory_mode === "tracked" ? (stock_quantity || 0) : null,
        sizeChart: size_chart || null,
        images: images?.length ? { create: images.map((img, i) => ({ imageUrl: img.image_url || img.imageUrl, sortOrder: img.sort_order ?? i })) } : undefined,
        colors: colors?.length ? { create: colors.map((c) => ({ name: c.name, code: c.code, imageUrl: c.image_url || null, isDefault: c.is_default || false })) } : undefined,
        sizes: sizes?.length ? { create: sizes.map((s) => ({ sizeLabel: s.size_label || s.sizeLabel, isAvailable: s.is_available ?? true })) } : undefined,
        subCategories: sub_category_ids?.length ? { create: sub_category_ids.map((cid) => ({ categoryId: cid })) } : undefined,
      },
      include: { images: true, colors: true, sizes: true, subCategories: true },
    });

    res.status(201).json({ success: true, data: product });
  } catch (err) {
    console.error("POST /admin/products error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// PUT /admin/products/:id
router.put("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Product not found" } });

    const { sku, name, slug, gender, category_id, price, currency, description, materials, details, packaging, status, inventory_mode, stock_quantity, size_chart, images, colors, sizes, sub_category_ids } = req.body;

    const nextName = name?.trim() || existing.name;
    const nextSlug = typeof slug === "string" && slug.trim()
      ? slug.trim()
      : name
        ? slugifyProductName(nextName)
        : existing.slug;
    if (!isValidProductSlug(nextSlug)) {
      return res.status(400).json({ success: false, error: { message: "Slug must contain lowercase letters, numbers, and hyphens only" } });
    }

    // Check unique constraints if changed
    if (sku && sku !== existing.sku) {
      const dupSku = await prisma.product.findUnique({ where: { sku } });
      if (dupSku) return res.status(409).json({ success: false, error: { message: "SKU already exists" } });
    }
    if (nextSlug !== existing.slug) {
      const dupSlug = await prisma.product.findUnique({ where: { slug: nextSlug } });
      if (dupSlug) return res.status(409).json({ success: false, error: { message: "Slug already exists" } });
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        sku: sku || existing.sku,
        name: nextName,
        slug: nextSlug,
        gender: gender || existing.gender,
        categoryId: category_id !== undefined ? (category_id || null) : existing.categoryId,
        price: price !== undefined ? Number(price) : existing.price,
        currency: currency || existing.currency,
        description: description !== undefined ? sanitizeHtml(description, sanitizeOpts) : existing.description,
        materials: materials !== undefined ? sanitizeHtml(materials, sanitizeOpts) : existing.materials,
        details: details !== undefined ? sanitizeHtml(details, sanitizeOpts) : existing.details,
        packaging: packaging !== undefined ? sanitizeHtml(packaging, sanitizeOpts) : existing.packaging,
        status: status || existing.status,
        inventoryMode: inventory_mode || existing.inventoryMode,
        stockQuantity: inventory_mode === "tracked" ? (stock_quantity || 0) : null,
        sizeChart: size_chart !== undefined ? (size_chart || null) : existing.sizeChart,
      },
    });

    // If the size chart was explicitly cleared, remove the uploaded file too
    if (size_chart === null && existing.sizeChart && existing.sizeChart.startsWith("/uploads/")) {
      const oldFile = path.join(uploadsDir, path.basename(existing.sizeChart));
      if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile);
    }

    // Replace child relations only when payload includes them
    if (images !== undefined) {
      await prisma.productImage.deleteMany({ where: { productId: id } });
      if (images.length > 0) {
        await prisma.productImage.createMany({ data: images.map((img, i) => ({ productId: id, imageUrl: img.image_url || img.imageUrl, sortOrder: img.sort_order ?? i })) });
      }
    }
    if (colors !== undefined) {
      await prisma.productColor.deleteMany({ where: { productId: id } });
      if (colors.length > 0) {
        await prisma.productColor.createMany({ data: colors.map((c) => ({ productId: id, name: c.name, code: c.code, imageUrl: c.image_url || null, isDefault: c.is_default || false })) });
      }
    }
    if (sizes !== undefined) {
      await prisma.productSize.deleteMany({ where: { productId: id } });
      if (sizes.length > 0) {
        await prisma.productSize.createMany({ data: sizes.map((s) => ({ productId: id, sizeLabel: s.size_label || s.sizeLabel, isAvailable: s.is_available ?? true })) });
      }
    }
    if (sub_category_ids !== undefined) {
      await prisma.productSubCategory.deleteMany({ where: { productId: id } });
      if (sub_category_ids.length > 0) {
        await prisma.productSubCategory.createMany({ data: sub_category_ids.map((cid) => ({ productId: id, categoryId: cid })) });
      }
    }

    const updated = await prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: "asc" } }, colors: true, sizes: true, subCategories: true },
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    console.error("PUT /admin/products/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// PATCH /admin/products/:id/status
router.patch("/products/:id/status", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    if (!status || !["active", "inactive"].includes(status)) {
      return res.status(400).json({ success: false, error: { message: "Status must be 'active' or 'inactive'" } });
    }

    const product = await prisma.product.update({ where: { id }, data: { status } });
    res.json({ success: true, data: product });
  } catch (err) {
    console.error("PATCH /admin/products/:id/status error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// PATCH /admin/products/:id/inventory
router.patch("/products/:id/inventory", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { inventory_mode, stock_quantity } = req.body;
    if (!inventory_mode || !["unlimited", "tracked"].includes(inventory_mode)) {
      return res.status(400).json({ success: false, error: { message: "inventory_mode must be 'unlimited' or 'tracked'" } });
    }

    const data = { inventoryMode: inventory_mode };
    if (inventory_mode === "unlimited") {
      data.stockQuantity = null;
    } else {
      data.stockQuantity = stock_quantity !== undefined ? Number(stock_quantity) : 0;
    }

    const product = await prisma.product.update({ where: { id }, data });
    res.json({ success: true, data: product });
  } catch (err) {
    console.error("PATCH /admin/products/:id/inventory error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// DELETE /admin/products/:id
router.delete("/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (existing && existing.sizeChart && existing.sizeChart.startsWith("/uploads/")) {
      const chartFile = path.join(uploadsDir, path.basename(existing.sizeChart));
      if (fs.existsSync(chartFile)) fs.unlinkSync(chartFile);
    }
    await prisma.productImage.deleteMany({ where: { productId: id } });
    await prisma.productColor.deleteMany({ where: { productId: id } });
    await prisma.productSize.deleteMany({ where: { productId: id } });
    await prisma.productSubCategory.deleteMany({ where: { productId: id } });
    await prisma.product.delete({ where: { id } });
    res.json({ success: true, data: { message: "Product deleted" } });
  } catch (err) {
    console.error("DELETE /admin/products/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// POST /admin/products/:id/images
router.post("/products/:id/images", upload.array("images", 10), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ success: false, error: { message: "Product not found" } });

    const files = req.files;
    if (!files || files.length === 0) {
      return res.status(400).json({ success: false, error: { message: "No images uploaded" } });
    }

    const maxSort = await prisma.productImage.aggregate({ where: { productId: id }, _max: { sortOrder: true } });
    let sortOrder = (maxSort._max.sortOrder ?? -1) + 1;

    const created = [];
    for (const file of files) {
      const image = await prisma.productImage.create({
        data: { productId: id, imageUrl: `/uploads/${file.filename}`, sortOrder: sortOrder++ },
      });
      created.push(image);
    }

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    console.error("POST /admin/products/:id/images error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
}, uploadErrorHandler);

// DELETE /admin/products/:id/images/:imageId
router.delete("/products/:id/images/:imageId", async (req, res) => {
  try {
    const imageId = Number(req.params.imageId);
    const image = await prisma.productImage.findUnique({ where: { id: imageId } });
    if (!image) return res.status(404).json({ success: false, error: { message: "Image not found" } });

    // Delete file from disk
    const filePath = path.join(uploadsDir, path.basename(image.imageUrl));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await prisma.productImage.delete({ where: { id: imageId } });
    res.json({ success: true, data: { message: "Image deleted" } });
  } catch (err) {
    console.error("DELETE /admin/products/:id/images/:imageId error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// PATCH /admin/products/:id/images/reorder
router.patch("/products/:id/images/reorder", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { image_ids } = req.body;
    if (!Array.isArray(image_ids)) {
      return res.status(400).json({ success: false, error: { message: "image_ids array is required" } });
    }

    await prisma.$transaction(
      image_ids.map((imageId, index) =>
        prisma.productImage.update({
          where: { id: Number(imageId), productId: id },
          data: { sortOrder: index },
        })
      )
    );

    res.json({ success: true, data: { message: "Reordered" } });
  } catch (err) {
    console.error("PATCH /admin/products/:id/images/reorder error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Product size chart (single image) ───────────────────────

// POST /admin/products/:id/size-chart — upload / replace the size chart image
router.post("/products/:id/size-chart", upload.single("size_chart"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      // Clean up the uploaded file if the product doesn't exist
      if (req.file) {
        const orphan = path.join(uploadsDir, req.file.filename);
        if (fs.existsSync(orphan)) fs.unlinkSync(orphan);
      }
      return res.status(404).json({ success: false, error: { message: "Product not found" } });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: { message: "Size chart image is required" } });
    }

    const sizeChartUrl = `/uploads/${req.file.filename}`;

    // Replace: delete the previous uploaded size chart file if any
    if (existing.sizeChart && existing.sizeChart.startsWith("/uploads/")) {
      const oldFile = path.join(uploadsDir, path.basename(existing.sizeChart));
      if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile);
    }

    const product = await prisma.product.update({
      where: { id },
      data: { sizeChart: sizeChartUrl },
    });

    res.status(201).json({ success: true, data: { id: product.id, size_chart: product.sizeChart } });
  } catch (err) {
    console.error("POST /admin/products/:id/size-chart error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
}, uploadErrorHandler);

// DELETE /admin/products/:id/size-chart — remove the size chart image
router.delete("/products/:id/size-chart", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Product not found" } });

    if (existing.sizeChart && existing.sizeChart.startsWith("/uploads/")) {
      const oldFile = path.join(uploadsDir, path.basename(existing.sizeChart));
      if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile);
    }

    const product = await prisma.product.update({ where: { id }, data: { sizeChart: null } });
    res.json({ success: true, data: { id: product.id, size_chart: null } });
  } catch (err) {
    console.error("DELETE /admin/products/:id/size-chart error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Categories (admin CRUD) ──────────────────────────────────

router.get("/categories", async (req, res) => {
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, include: { children: true } });
    res.json({ success: true, data: categories });
  } catch (err) {
    console.error("GET /admin/categories error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.post("/categories", async (req, res) => {
  try {
    const { name, slug, image_url, gender, parent_id } = req.body;
    if (!name || !slug || !gender) {
      return res.status(400).json({ success: false, error: { message: "Missing required fields: name, slug, gender" } });
    }

    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) return res.status(409).json({ success: false, error: { message: "Slug already exists" } });

    const category = await prisma.category.create({
      data: { name, slug, imageUrl: image_url || null, gender, parentId: parent_id || null },
    });
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    console.error("POST /admin/categories error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.put("/categories/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, slug, image_url, gender, parent_id } = req.body;
    const category = await prisma.category.update({
      where: { id },
      data: { name, slug, imageUrl: image_url, gender, parentId: parent_id },
    });
    res.json({ success: true, data: category });
  } catch (err) {
    console.error("PUT /admin/categories/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.delete("/categories/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    // Unlink products from this category first
    await prisma.product.updateMany({ where: { categoryId: id }, data: { categoryId: null } });
    await prisma.productSubCategory.deleteMany({ where: { categoryId: id } });
    await prisma.category.delete({ where: { id } });
    res.json({ success: true, data: { message: "Category deleted" } });
  } catch (err) {
    console.error("DELETE /admin/categories/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Category Image Upload ─────────────────────────────────────

router.post("/categories/:id/image", upload.single("image"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) return res.status(404).json({ success: false, error: { message: "Category not found" } });

    if (!req.file) {
      return res.status(400).json({ success: false, error: { message: "No image uploaded" } });
    }

    const imageUrl = `/uploads/${req.file.filename}`;
    const updated = await prisma.category.update({
      where: { id },
      data: { imageUrl },
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    console.error("POST /admin/categories/:id/image error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Testimonials (admin CRUD) ────────────────────────────────

router.get("/blogs", async (req, res) => {
  try {
    const { page = "1", limit = "100", search, status } = req.query;
    const where = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { slug: { contains: search } },
      ];
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [blogs, total] = await Promise.all([
      prisma.blog.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { publishedDate: "desc" },
      }),
      prisma.blog.count({ where }),
    ]);

    res.json({
      success: true,
      data: blogs,
      meta: { page: pageNum, limit: limitNum, total, total_pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    console.error("GET /admin/blogs error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.get("/blogs/:id", async (req, res) => {
  try {
    const blog = await prisma.blog.findUnique({ where: { id: Number(req.params.id) } });
    if (!blog) return res.status(404).json({ success: false, error: { message: "Blog not found" } });
    res.json({ success: true, data: blog });
  } catch (err) {
    console.error("GET /admin/blogs/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.post("/blogs", upload.single("image"), async (req, res) => {
  try {
    const { title, excerpt, content, slug, status, published_date, meta_title, meta_description } = req.body;
    if (!title || !excerpt || !content) {
      return res.status(400).json({ success: false, error: { message: "Missing required fields: title, excerpt, content" } });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, error: { message: "Featured image is required" } });
    }

    // Generate slug if not provided, ensure uniqueness
    let finalSlug = slug?.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    let slugCounter = 0;
    while (true) {
      const exists = await prisma.blog.findUnique({ where: { slug: slugCounter > 0 ? `${finalSlug}-${slugCounter}` : finalSlug } });
      if (!exists) break;
      slugCounter++;
    }
    finalSlug = slugCounter > 0 ? `${finalSlug}-${slugCounter}` : finalSlug;

    const blog = await prisma.blog.create({
      data: {
        title: title.trim(),
        slug: finalSlug,
        excerpt: excerpt.trim(),
        content: sanitizeHtml(content, sanitizeOpts),
        imageUrl: `/uploads/${req.file.filename}`,
        metaTitle: meta_title?.trim() || null,
        metaDescription: meta_description?.trim() || null,
        status: status || "published",
        publishedDate: published_date ? new Date(published_date) : new Date(),
      },
    });

    res.status(201).json({ success: true, data: blog });
  } catch (err) {
    console.error("POST /admin/blogs error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.put("/blogs/:id", upload.single("image"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.blog.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Blog not found" } });

    const { title, excerpt, content, slug, status, published_date, meta_title, meta_description } = req.body;

    let imageUrl = existing.imageUrl;
    if (req.file) {
      const oldPath = path.join(uploadsDir, path.basename(existing.imageUrl));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      imageUrl = `/uploads/${req.file.filename}`;
    }

    let finalSlug = slug?.trim() || title?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || existing.slug;
    if (finalSlug !== existing.slug) {
      let slugCounter = 0;
      while (true) {
        const exists = await prisma.blog.findUnique({ where: { slug: slugCounter > 0 ? `${finalSlug}-${slugCounter}` : finalSlug } });
        if (!exists || exists.id === id) break;
        slugCounter++;
      }
      finalSlug = slugCounter > 0 ? `${finalSlug}-${slugCounter}` : finalSlug;
    }

    const blog = await prisma.blog.update({
      where: { id },
      data: {
        title: title?.trim() || existing.title,
        slug: finalSlug,
        excerpt: excerpt?.trim() || existing.excerpt,
        content: content !== undefined ? sanitizeHtml(content, sanitizeOpts) : existing.content,
        imageUrl,
        metaTitle: meta_title !== undefined ? (meta_title?.trim() || null) : existing.metaTitle,
        metaDescription: meta_description !== undefined ? (meta_description?.trim() || null) : existing.metaDescription,
        status: status || existing.status,
        publishedDate: published_date ? new Date(published_date) : existing.publishedDate,
      },
    });

    res.json({ success: true, data: blog });
  } catch (err) {
    console.error("PUT /admin/blogs/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.delete("/blogs/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.blog.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Blog not found" } });

    const filePath = path.join(uploadsDir, path.basename(existing.imageUrl));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await prisma.blog.delete({ where: { id } });
    res.json({ success: true, data: { message: "Blog deleted" } });
  } catch (err) {
    console.error("DELETE /admin/blogs/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// POST /admin/images — upload a single image and return its URL
// (used to embed images inside rich-text blog content)
router.post("/images", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: { message: "Image is required" } });
    }
    res.status(201).json({ success: true, data: { url: `/uploads/${req.file.filename}` } });
  } catch (err) {
    console.error("POST /admin/images error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
}, uploadErrorHandler);

// ─── Testimonials (admin CRUD) ────────────────────────────────

router.get("/testimonials", async (_req, res) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    res.json({ success: true, data: testimonials });
  } catch (err) {
    console.error("GET /admin/testimonials error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.post("/testimonials", upload.single("image"), async (req, res) => {
  try {
    const { name, location, review, sort_order, is_active } = req.body;
    if (!name || !location || !review) {
      return res.status(400).json({ success: false, error: { message: "Missing required fields: name, location, review" } });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, error: { message: "Image is required" } });
    }

    let sortOrder = sort_order !== undefined && sort_order !== "" ? Number(sort_order) : null;
    if (sortOrder === null || Number.isNaN(sortOrder)) {
      const maxSort = await prisma.testimonial.aggregate({ _max: { sortOrder: true } });
      sortOrder = (maxSort._max.sortOrder ?? -1) + 1;
    }

    const testimonial = await prisma.testimonial.create({
      data: {
        name: name.trim(),
        location: location.trim(),
        review: sanitizeHtml(review.trim(), { allowedTags: [], disallowedTagsMode: "discard" }),
        imageUrl: `/uploads/${req.file.filename}`,
        sortOrder,
        isActive: is_active === undefined ? true : is_active === "true" || is_active === true,
      },
    });

    res.status(201).json({ success: true, data: testimonial });
  } catch (err) {
    console.error("POST /admin/testimonials error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.put("/testimonials/:id", upload.single("image"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Testimonial not found" } });

    const { name, location, review, sort_order, is_active } = req.body;

    let imageUrl = existing.imageUrl;
    if (req.file) {
      // Remove replaced image from disk if it lives in uploads
      const oldPath = path.join(uploadsDir, path.basename(existing.imageUrl));
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: {
        name: name ? name.trim() : existing.name,
        location: location ? location.trim() : existing.location,
        review: review !== undefined ? sanitizeHtml(review.trim(), { allowedTags: [], disallowedTagsMode: "discard" }) : existing.review,
        imageUrl,
        sortOrder: sort_order !== undefined && sort_order !== "" ? Number(sort_order) : existing.sortOrder,
        isActive: is_active === undefined ? existing.isActive : (is_active === "true" || is_active === true),
      },
    });

    res.json({ success: true, data: testimonial });
  } catch (err) {
    console.error("PUT /admin/testimonials/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.delete("/testimonials/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.testimonial.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Testimonial not found" } });

    const filePath = path.join(uploadsDir, path.basename(existing.imageUrl));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await prisma.testimonial.delete({ where: { id } });
    res.json({ success: true, data: { message: "Testimonial deleted" } });
  } catch (err) {
    console.error("DELETE /admin/testimonials/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Social Links (admin CRUD) ───────────────────────────────

// GET /admin/social-links — all platforms (url may be null)
router.get("/social-links", async (_req, res) => {
  try {
    const links = await prisma.socialLink.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
    res.json({ success: true, data: links });
  } catch (err) {
    console.error("GET /admin/social-links error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// PUT /admin/social-links/:id — update url for a platform
router.put("/social-links/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.socialLink.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Social link not found" } });

    const { url } = req.body;
    const link = await prisma.socialLink.update({
      where: { id },
      data: { url: url !== undefined && url !== null ? String(url).trim() || null : existing.url },
    });
    res.json({ success: true, data: link });
  } catch (err) {
    console.error("PUT /admin/social-links/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Videos (admin CRUD) ─────────────────────────────────────

// Multer instance allowing video files + cover images
const mediaStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const mediaUpload = multer({
  storage: mediaStorage,
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const imageRe = /jpeg|jpg|png|gif|webp|svg/;
    const videoRe = /mp4|webm|ogg|mov|m4v/;
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    if (file.mimetype.startsWith("video/") && videoRe.test(ext)) return cb(null, true);
    if (imageRe.test(ext)) return cb(null, true);
    cb(new Error("Allowed files: images (jpg, png, gif, webp, svg) or videos (mp4, webm, ogg, mov, m4v)"));
  },
});

// GET /admin/videos
router.get("/videos", async (_req, res) => {
  try {
    const videos = await prisma.video.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
    const mapped = videos.map((v) => ({
      id: v.id,
      title: v.title,
      video_type: v.videoType,
      video_url: v.videoUrl,
      cover_image: v.coverImage,
      sort_order: v.sortOrder,
      is_active: v.isActive,
      created_at: v.createdAt,
      updated_at: v.updatedAt,
    }));
    res.json({ success: true, data: mapped });
  } catch (err) {
    console.error("GET /admin/videos error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.get("/videos/:id", async (req, res) => {
  try {
    const video = await prisma.video.findUnique({ where: { id: Number(req.params.id) } });
    if (!video) return res.status(404).json({ success: false, error: { message: "Video not found" } });
    res.json({
      success: true,
      data: {
        id: video.id,
        title: video.title,
        video_type: video.videoType,
        video_url: video.videoUrl,
        cover_image: video.coverImage,
        sort_order: video.sortOrder,
        is_active: video.isActive,
        created_at: video.createdAt,
        updated_at: video.updatedAt,
      },
    });
  } catch (err) {
    console.error("GET /admin/videos/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// POST /admin/videos — body: title, video_type, video_url, sort_order, is_active
// fields: cover (image), video (optional video file for self_hosted)
router.post("/videos", mediaUpload.fields([{ name: "cover", maxCount: 1 }, { name: "video", maxCount: 1 }]), async (req, res) => {
  try {
    const { title, video_type, video_url, sort_order, is_active } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: { message: "Title is required" } });
    }

    const files = req.files || {};
    const cover = files.cover?.[0];

    let finalVideoType = video_type || "self_hosted";
    let finalVideoUrl = video_url?.trim() || "";

    // If a video file is uploaded, use it (self-hosted)
    if (files.video?.[0]) {
      finalVideoType = "self_hosted";
      finalVideoUrl = `/uploads/${files.video[0].filename}`;
    } else if (finalVideoType !== "self_hosted" && !finalVideoUrl) {
      return res.status(400).json({ success: false, error: { message: "Video URL is required for this type" } });
    }

    if (!finalVideoUrl) {
      return res.status(400).json({ success: false, error: { message: "Video source is required (upload a file or provide a URL)" } });
    }

    let sortOrder = sort_order !== undefined && sort_order !== "" ? Number(sort_order) : null;
    if (sortOrder === null || Number.isNaN(sortOrder)) {
      const maxSort = await prisma.video.aggregate({ _max: { sortOrder: true } });
      sortOrder = (maxSort._max.sortOrder ?? -1) + 1;
    }

    const video = await prisma.video.create({
      data: {
        title: title.trim(),
        videoType: finalVideoType,
        videoUrl: finalVideoUrl,
        coverImage: cover ? `/uploads/${cover.filename}` : null,
        sortOrder,
        isActive: is_active === undefined ? true : (is_active === "true" || is_active === true),
      },
    });

    res.status(201).json({ success: true, data: video });
  } catch (err) {
    console.error("POST /admin/videos error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
}, (err, _req, res, _next) => {
  if (err) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ success: false, error: { message: "File too large. Max video size is 500MB." } });
    }
    return res.status(400).json({ success: false, error: { message: err.message || "File upload failed" } });
  }
  _next();
});

// PUT /admin/videos/:id
router.put("/videos/:id", mediaUpload.fields([{ name: "cover", maxCount: 1 }, { name: "video", maxCount: 1 }]), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.video.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Video not found" } });

    const { title, video_type, video_url, sort_order, is_active } = req.body;
    const files = req.files || {};
    const cover = files.cover?.[0];

    let finalVideoType = video_type || existing.videoType;
    let finalVideoUrl = video_url?.trim() ?? "";

    if (files.video?.[0]) {
      // Replace old self-hosted video file
      if (existing.videoType === "self_hosted" && existing.videoUrl.startsWith("/uploads/")) {
        const oldVid = path.join(uploadsDir, path.basename(existing.videoUrl));
        if (fs.existsSync(oldVid)) fs.unlinkSync(oldVid);
      }
      finalVideoType = "self_hosted";
      finalVideoUrl = `/uploads/${files.video[0].filename}`;
    } else if (video_url !== undefined && video_url !== null) {
      finalVideoUrl = video_url.trim();
      if (!finalVideoUrl && finalVideoType === "self_hosted" && existing.videoType === "self_hosted") {
        finalVideoUrl = existing.videoUrl;
      }
    } else {
      finalVideoUrl = existing.videoUrl;
      finalVideoType = existing.videoType;
    }

    if (finalVideoType !== "self_hosted" && !finalVideoUrl) {
      return res.status(400).json({ success: false, error: { message: "Video URL is required for this type" } });
    }
    if (!finalVideoUrl) {
      return res.status(400).json({ success: false, error: { message: "Video source is required" } });
    }

    // Replace cover image if new one uploaded
    let coverImage = existing.coverImage;
    if (cover) {
      if (existing.coverImage && existing.coverImage.startsWith("/uploads/")) {
        const oldCover = path.join(uploadsDir, path.basename(existing.coverImage));
        if (fs.existsSync(oldCover)) fs.unlinkSync(oldCover);
      }
      coverImage = `/uploads/${cover.filename}`;
    }

    const video = await prisma.video.update({
      where: { id },
      data: {
        title: title?.trim() || existing.title,
        videoType: finalVideoType,
        videoUrl: finalVideoUrl,
        coverImage,
        sortOrder: sort_order !== undefined && sort_order !== "" ? Number(sort_order) : existing.sortOrder,
        isActive: is_active === undefined ? existing.isActive : (is_active === "true" || is_active === true),
      },
    });

    res.json({ success: true, data: video });
  } catch (err) {
    console.error("PUT /admin/videos/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
}, (err, _req, res, _next) => {
  if (err) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ success: false, error: { message: "File too large. Max video size is 500MB." } });
    }
    return res.status(400).json({ success: false, error: { message: err.message || "File upload failed" } });
  }
  _next();
});

router.delete("/videos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.video.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Video not found" } });

    const coverPath = existing.coverImage?.startsWith("/uploads/") ? path.join(uploadsDir, path.basename(existing.coverImage)) : null;
    if (coverPath && fs.existsSync(coverPath)) fs.unlinkSync(coverPath);

    if (existing.videoType === "self_hosted" && existing.videoUrl.startsWith("/uploads/")) {
      const vidPath = path.join(uploadsDir, path.basename(existing.videoUrl));
      if (fs.existsSync(vidPath)) fs.unlinkSync(vidPath);
    }

    await prisma.video.delete({ where: { id } });
    res.json({ success: true, data: { message: "Video deleted" } });
  } catch (err) {
    console.error("DELETE /admin/videos/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Founders (admin CRUD) ──────────────────────────────────

// GET /admin/founders — all founders (image may be null)
router.get("/founders", async (_req, res) => {
  try {
    const founders = await prisma.founder.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
    const mapped = founders.map((f) => ({
      id: f.id,
      title: f.title,
      name: f.name,
      role: f.role,
      message: f.message,
      image_url: f.imageUrl,
      sort_order: f.sortOrder,
      is_active: f.isActive,
      created_at: f.createdAt,
      updated_at: f.updatedAt,
    }));
    res.json({ success: true, data: mapped });
  } catch (err) {
    console.error("GET /admin/founders error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// GET /admin/founders/:id
router.get("/founders/:id", async (req, res) => {
  try {
    const founder = await prisma.founder.findUnique({ where: { id: Number(req.params.id) } });
    if (!founder) return res.status(404).json({ success: false, error: { message: "Founder not found" } });
    res.json({
      success: true,
      data: {
        id: founder.id,
        title: founder.title,
        name: founder.name,
        role: founder.role,
        message: founder.message,
        image_url: founder.imageUrl,
        sort_order: founder.sortOrder,
        is_active: founder.isActive,
        created_at: founder.createdAt,
        updated_at: founder.updatedAt,
      },
    });
  } catch (err) {
    console.error("GET /admin/founders/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// POST /admin/founders — body: title, name, role, message, sort_order, is_active
// field: image (optional portrait)
router.post("/founders", mediaUpload.single("image"), async (req, res) => {
  try {
    const { title, name, role, message, sort_order, is_active } = req.body;
    if (!name || !name.trim() || !role || !role.trim() || !message || !message.trim()) {
      return res.status(400).json({ success: false, error: { message: "Name, role and message are required" } });
    }

    let sortOrder = sort_order !== undefined && sort_order !== "" ? Number(sort_order) : null;
    if (sortOrder === null || Number.isNaN(sortOrder)) {
      const maxSort = await prisma.founder.aggregate({ _max: { sortOrder: true } });
      sortOrder = (maxSort._max.sortOrder ?? -1) + 1;
    }

    const founder = await prisma.founder.create({
      data: {
        title: title?.trim() ?? "Founder's Message",
        name: name.trim(),
        role: role.trim(),
        message: message.trim(),
        imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
        sortOrder,
        isActive: is_active === undefined ? true : (is_active === "true" || is_active === true),
      },
    });

    res.status(201).json({ success: true, data: founder });
  } catch (err) {
    console.error("POST /admin/founders error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// PUT /admin/founders/:id — optional image replacement
router.put("/founders/:id", mediaUpload.single("image"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.founder.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Founder not found" } });

    const { title, name, role, message, sort_order, is_active, remove_image } = req.body;

    let nextImage = existing.imageUrl;
    if (req.file) {
      if (existing.imageUrl && existing.imageUrl.startsWith("/uploads/")) {
        const oldImg = path.join(uploadsDir, path.basename(existing.imageUrl));
        if (fs.existsSync(oldImg)) fs.unlinkSync(oldImg);
      }
      nextImage = `/uploads/${req.file.filename}`;
    } else if (remove_image === "true" || remove_image === true) {
      if (existing.imageUrl && existing.imageUrl.startsWith("/uploads/")) {
        const oldImg = path.join(uploadsDir, path.basename(existing.imageUrl));
        if (fs.existsSync(oldImg)) fs.unlinkSync(oldImg);
      }
      nextImage = null;
    }

    const founder = await prisma.founder.update({
      where: { id },
      data: {
        title: title !== undefined && title !== "" ? title.trim() : existing.title,
        name: name !== undefined && name !== "" ? name.trim() : existing.name,
        role: role !== undefined && role !== "" ? role.trim() : existing.role,
        message: message !== undefined && message !== "" ? message.trim() : existing.message,
        imageUrl: nextImage,
        sortOrder: sort_order !== undefined && sort_order !== "" ? Number(sort_order) : existing.sortOrder,
        isActive: is_active === undefined ? existing.isActive : (is_active === "true" || is_active === true),
      },
    });

    res.json({ success: true, data: founder });
  } catch (err) {
    console.error("PUT /admin/founders/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// DELETE /admin/founders/:id — removes founder and its image
router.delete("/founders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.founder.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Founder not found" } });

    if (existing.imageUrl && existing.imageUrl.startsWith("/uploads/")) {
      const imgPath = path.join(uploadsDir, path.basename(existing.imageUrl));
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await prisma.founder.delete({ where: { id } });
    res.json({ success: true, data: { message: "Founder deleted" } });
  } catch (err) {
    console.error("DELETE /admin/founders/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Fabric Categories (Sample Swatches) ─────────────────────

router.get("/fabric-categories", async (_req, res) => {
  try {
    const items = await prisma.fabricCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
    const mapped = items.map((f) => ({
      id: f.id,
      title: f.title,
      description: f.description,
      image_url: f.imageUrl,
      sort_order: f.sortOrder,
      is_active: f.isActive,
      created_at: f.createdAt,
      updated_at: f.updatedAt,
    }));
    res.json({ success: true, data: mapped });
  } catch (err) {
    console.error("GET /admin/fabric-categories error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// GET /admin/fabric-categories/:id
router.get("/fabric-categories/:id", async (req, res) => {
  try {
    const item = await prisma.fabricCategory.findUnique({ where: { id: Number(req.params.id) } });
    if (!item) return res.status(404).json({ success: false, error: { message: "Fabric category not found" } });
    res.json({
      success: true,
      data: {
        id: item.id,
        title: item.title,
        description: item.description,
        image_url: item.imageUrl,
        sort_order: item.sortOrder,
        is_active: item.isActive,
        created_at: item.createdAt,
        updated_at: item.updatedAt,
      },
    });
  } catch (err) {
    console.error("GET /admin/fabric-categories/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// POST /admin/fabric-categories — body: title, description, sort_order, is_active
// field: image (optional fabric swatch image)
router.post("/fabric-categories", mediaUpload.single("image"), async (req, res) => {
  try {
    const { title, description, sort_order, is_active } = req.body;
    if (!title || !title.trim() || !description || !description.trim()) {
      return res.status(400).json({ success: false, error: { message: "Title and description are required" } });
    }

    let sortOrder = sort_order !== undefined && sort_order !== "" ? Number(sort_order) : null;
    if (sortOrder === null || Number.isNaN(sortOrder)) {
      const maxSort = await prisma.fabricCategory.aggregate({ _max: { sortOrder: true } });
      sortOrder = (maxSort._max.sortOrder ?? -1) + 1;
    }

    const item = await prisma.fabricCategory.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
        sortOrder,
        isActive: is_active === undefined ? true : (is_active === "true" || is_active === true),
      },
    });

    res.status(201).json({ success: true, data: item });
  } catch (err) {
    console.error("POST /admin/fabric-categories error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// PUT /admin/fabric-categories/:id — optional image replacement
router.put("/fabric-categories/:id", mediaUpload.single("image"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.fabricCategory.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Fabric category not found" } });

    const { title, description, sort_order, is_active, remove_image } = req.body;

    let nextImage = existing.imageUrl;
    if (req.file) {
      if (existing.imageUrl && existing.imageUrl.startsWith("/uploads/")) {
        const oldImg = path.join(uploadsDir, path.basename(existing.imageUrl));
        if (fs.existsSync(oldImg)) fs.unlinkSync(oldImg);
      }
      nextImage = `/uploads/${req.file.filename}`;
    } else if (remove_image === "true" || remove_image === true) {
      if (existing.imageUrl && existing.imageUrl.startsWith("/uploads/")) {
        const oldImg = path.join(uploadsDir, path.basename(existing.imageUrl));
        if (fs.existsSync(oldImg)) fs.unlinkSync(oldImg);
      }
      nextImage = null;
    }

    const item = await prisma.fabricCategory.update({
      where: { id },
      data: {
        title: title !== undefined && title !== "" ? title.trim() : existing.title,
        description: description !== undefined && description !== "" ? description.trim() : existing.description,
        imageUrl: nextImage,
        sortOrder: sort_order !== undefined && sort_order !== "" ? Number(sort_order) : existing.sortOrder,
        isActive: is_active === undefined ? existing.isActive : (is_active === "true" || is_active === true),
      },
    });

    res.json({ success: true, data: item });
  } catch (err) {
    console.error("PUT /admin/fabric-categories/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// DELETE /admin/fabric-categories/:id — removes item and its image
router.delete("/fabric-categories/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.fabricCategory.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Fabric category not found" } });

    if (existing.imageUrl && existing.imageUrl.startsWith("/uploads/")) {
      const imgPath = path.join(uploadsDir, path.basename(existing.imageUrl));
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await prisma.fabricCategory.delete({ where: { id } });
    res.json({ success: true, data: { message: "Fabric category deleted" } });
  } catch (err) {
    console.error("DELETE /admin/fabric-categories/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Collections (Home Page Collections) ──────────────────────
// Collections power the dynamic "Browse Collection" mosaic on the home page
// (6 per gender). Each has an image and a name shown on hover.

router.get("/collections", async (req, res) => {
  try {
    const { gender } = req.query;
    const where = {};
    if (gender) where.gender = gender;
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
      is_active: c.isActive,
      created_at: c.createdAt,
      updated_at: c.updatedAt,
    }));
    res.json({ success: true, data: mapped });
  } catch (err) {
    console.error("GET /admin/collections error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// GET /admin/collections/:id
router.get("/collections/:id", async (req, res) => {
  try {
    const item = await prisma.collection.findUnique({ where: { id: Number(req.params.id) } });
    if (!item) return res.status(404).json({ success: false, error: { message: "Collection not found" } });
    res.json({
      success: true,
      data: {
        id: item.id,
        name: item.name,
        gender: item.gender,
        image_url: item.imageUrl,
        sort_order: item.sortOrder,
        is_active: item.isActive,
        created_at: item.createdAt,
        updated_at: item.updatedAt,
      },
    });
  } catch (err) {
    console.error("GET /admin/collections/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// POST /admin/collections — body: name, gender, sort_order, is_active; field: image
router.post("/collections", mediaUpload.single("image"), async (req, res) => {
  try {
    const { name, gender, sort_order, is_active } = req.body;
    if (!name || !name.trim() || !gender || !gender.trim()) {
      return res.status(400).json({ success: false, error: { message: "Name and gender are required" } });
    }

    let sortOrder = sort_order !== undefined && sort_order !== "" ? Number(sort_order) : null;
    if (sortOrder === null || Number.isNaN(sortOrder)) {
      const maxSort = await prisma.collection.aggregate({ _max: { sortOrder: true } });
      sortOrder = (maxSort._max.sortOrder ?? -1) + 1;
    }

    const item = await prisma.collection.create({
      data: {
        name: name.trim(),
        gender: gender.trim(),
        imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
        sortOrder,
        isActive: is_active === undefined ? true : (is_active === "true" || is_active === true),
      },
    });

    res.status(201).json({ success: true, data: item });
  } catch (err) {
    console.error("POST /admin/collections error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// PUT /admin/collections/:id — optional image replacement
router.put("/collections/:id", mediaUpload.single("image"), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.collection.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Collection not found" } });

    const { name, gender, sort_order, is_active, remove_image } = req.body;

    let nextImage = existing.imageUrl;
    if (req.file) {
      if (existing.imageUrl && existing.imageUrl.startsWith("/uploads/")) {
        const oldImg = path.join(uploadsDir, path.basename(existing.imageUrl));
        if (fs.existsSync(oldImg)) fs.unlinkSync(oldImg);
      }
      nextImage = `/uploads/${req.file.filename}`;
    } else if (remove_image === "true" || remove_image === true) {
      if (existing.imageUrl && existing.imageUrl.startsWith("/uploads/")) {
        const oldImg = path.join(uploadsDir, path.basename(existing.imageUrl));
        if (fs.existsSync(oldImg)) fs.unlinkSync(oldImg);
      }
      nextImage = null;
    }

    const item = await prisma.collection.update({
      where: { id },
      data: {
        name: name !== undefined && name !== "" ? name.trim() : existing.name,
        gender: gender !== undefined && gender !== "" ? gender.trim() : existing.gender,
        imageUrl: nextImage,
        sortOrder: sort_order !== undefined && sort_order !== "" ? Number(sort_order) : existing.sortOrder,
        isActive: is_active === undefined ? existing.isActive : (is_active === "true" || is_active === true),
      },
    });

    res.json({ success: true, data: item });
  } catch (err) {
    console.error("PUT /admin/collections/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// DELETE /admin/collections/:id — removes item and its image
router.delete("/collections/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.collection.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, error: { message: "Collection not found" } });

    if (existing.imageUrl && existing.imageUrl.startsWith("/uploads/")) {
      const imgPath = path.join(uploadsDir, path.basename(existing.imageUrl));
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await prisma.collection.delete({ where: { id } });
    res.json({ success: true, data: { message: "Collection deleted" } });
  } catch (err) {
    console.error("DELETE /admin/collections/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Enquiries ────────────────────────────────────────────────

router.get("/enquiries", async (req, res) => {
  try {
    const { status, date_from, date_to, search, page = "1", limit = "50" } = req.query;
    const where = {};
    if (status) where.status = status;
    if (date_from || date_to) {
      where.createdAt = {};
      if (date_from) where.createdAt.gte = new Date(date_from);
      if (date_to) where.createdAt.lte = new Date(date_to);
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [enquiries, total] = await Promise.all([
      prisma.enquiry.findMany({ where, skip, take: limitNum, orderBy: { createdAt: "desc" } }),
      prisma.enquiry.count({ where }),
    ]);

    res.json({
      success: true,
      data: enquiries,
      meta: { page: pageNum, limit: limitNum, total, total_pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    console.error("GET /admin/enquiries error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.get("/enquiries/:id", async (req, res) => {
  try {
    const enquiry = await prisma.enquiry.findUnique({ where: { id: Number(req.params.id) } });
    if (!enquiry) return res.status(404).json({ success: false, error: { message: "Enquiry not found" } });
    res.json({ success: true, data: enquiry });
  } catch (err) {
    console.error("GET /admin/enquiries/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.patch("/enquiries/:id/status", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    if (!status) return res.status(400).json({ success: false, error: { message: "Status is required" } });

    const enquiry = await prisma.enquiry.update({ where: { id }, data: { status } });
    res.json({ success: true, data: enquiry });
  } catch (err) {
    console.error("PATCH /admin/enquiries/:id/status error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.delete("/enquiries/:id", async (req, res) => {
  try {
    await prisma.enquiry.delete({ where: { id: Number(req.params.id) } });
    res.json({ success: true, data: { message: "Enquiry deleted" } });
  } catch (err) {
    console.error("DELETE /admin/enquiries/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Orders ───────────────────────────────────────────────────

router.get("/orders", async (req, res) => {
  try {
    const { status, date_from, date_to, search, page = "1", limit = "50" } = req.query;
    const where = {};
    if (status) where.status = status;
    if (date_from || date_to) {
      where.createdAt = {};
      if (date_from) where.createdAt.gte = new Date(date_from);
      if (date_to) where.createdAt.lte = new Date(date_to);
    }
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(100, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.order.count({ where }),
    ]);

    const mapped = orders.map((o) => ({
      ...o,
      tailoringFor: o.tailoringFor,
      interestedIn: o.interestedIn,
      colors: o.colors,
      patterns: o.patterns,
      price: o.price ? Number(o.price) : null,
      items: o.items?.map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        colorName: i.colorName,
        sizeLabel: i.sizeLabel,
        unitPrice: Number(i.unitPrice),
        quantity: i.quantity,
        lineTotal: Number(i.lineTotal),
      })) || [],
    }));

    res.json({
      success: true,
      data: mapped,
      meta: { page: pageNum, limit: limitNum, total, total_pages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    console.error("GET /admin/orders error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.get("/orders/:id", async (req, res) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: Number(req.params.id) },
      include: { items: { orderBy: { id: "asc" } } },
    });
    if (!order) return res.status(404).json({ success: false, error: { message: "Order not found" } });
    res.json({
      success: true,
      data: {
        ...order,
        tailoringFor: order.tailoringFor,
        interestedIn: order.interestedIn,
        colors: order.colors,
        patterns: order.patterns,
        price: order.price ? Number(order.price) : null,
        items: order.items.map((i) => ({
          id: i.id,
          product_id: i.productId,
          product_name: i.productName,
          color_name: i.colorName,
          size_label: i.sizeLabel,
          unit_price: Number(i.unitPrice),
          quantity: i.quantity,
          line_total: Number(i.lineTotal),
        })),
      },
    });
  } catch (err) {
    console.error("GET /admin/orders/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.patch("/orders/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, price } = req.body;
    const data = {};
    if (status) data.status = status;
    if (price !== undefined) data.price = Number(price);

    const order = await prisma.order.update({ where: { id }, data });
    res.json({ success: true, data: order });
  } catch (err) {
    console.error("PATCH /admin/orders/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.delete("/orders/:id", async (req, res) => {
  try {
    await prisma.order.delete({ where: { id: Number(req.params.id) } });
    res.json({ success: true, data: { message: "Order deleted" } });
  } catch (err) {
    console.error("DELETE /admin/orders/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

// ─── Users / Customers ────────────────────────────────────────

router.get("/users", async (_req, res) => {
  try {
    const [users, spendByUser, guestOrderCount, totalOrderCount] = await Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { orders: true } } },
      }),
      prisma.order.groupBy({
        by: ["userId"],
        where: { userId: { not: null } },
        _sum: { price: true },
      }),
      prisma.order.count({ where: { userId: null } }),
      prisma.order.count(),
    ]);

    const spendMap = new Map(spendByUser.map((s) => [s.userId, Number(s._sum.price || 0)]));

    const mapped = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      total_orders: u._count.orders,
      total_spent: spendMap.get(u.id) || 0,
      created_at: u.createdAt,
    }));

    res.json({
      success: true,
      data: mapped,
      meta: {
        total_users: mapped.length,
        total_orders: totalOrderCount,
        registered_orders: totalOrderCount - guestOrderCount,
        guest_orders: guestOrderCount,
      },
    });
  } catch (err) {
    console.error("GET /admin/users error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
          include: { items: true },
        },
      },
    });
    if (!user) return res.status(404).json({ success: false, error: { message: "User not found" } });

    const ordersTotal = user.orders.reduce((sum, o) => sum + Number(o.price || 0), 0);

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        created_at: user.createdAt,
        total_orders: user.orders.length,
        total_spent: ordersTotal,
        orders: user.orders.map((o) => ({
          id: o.id,
          reference: `ORD-${o.id}`,
          status: o.status,
          source: o.source,
          price: o.price ? Number(o.price) : null,
          items_count: o.items.length,
          created_at: o.createdAt,
        })),
      },
    });
  } catch (err) {
    console.error("GET /admin/users/:id error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});


// ??? Booking section images ??????????????????????????????????

const defaultBookingSectionImages = {
  topImageUrl: "/collections/artboard3.png",
  leftImageUrl: "/collections/artboard1.png",
  bottomImageUrl: "/collections/artboard2.png",
};

const mapBookingSectionImages = (images) => ({
  top_image_url: images.topImageUrl,
  left_image_url: images.leftImageUrl,
  bottom_image_url: images.bottomImageUrl,
});

router.get("/booking-images", async (_req, res) => {
  try {
    const settings = await prisma.bookingSectionImage.findUnique({ where: { id: 1 } });
    res.json({ success: true, data: mapBookingSectionImages(settings ?? defaultBookingSectionImages) });
  } catch (err) {
    console.error("GET /admin/booking-images error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

router.put("/booking-images", async (req, res) => {
  try {
    const fields = {
      top_image_url: "topImageUrl",
      left_image_url: "leftImageUrl",
      bottom_image_url: "bottomImageUrl",
    };
    const updates = {};
    for (const [field, dbField] of Object.entries(fields)) {
      if (req.body[field] === undefined) continue;
      const value = req.body[field];
      if (value !== null && (typeof value !== "string" || value.length > 500)) {
        return res.status(400).json({ success: false, error: { message: `Invalid ${field}` } });
      }
      updates[dbField] = value;
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, error: { message: "At least one image URL is required" } });
    }

    const settings = await prisma.bookingSectionImage.upsert({
      where: { id: 1 },
      update: updates,
      create: { id: 1, ...defaultBookingSectionImages, ...updates },
    });
    res.json({ success: true, data: mapBookingSectionImages(settings) });
  } catch (err) {
    console.error("PUT /admin/booking-images error:", err);
    res.status(500).json({ success: false, error: { message: "Internal server error" } });
  }
});

export default router;
