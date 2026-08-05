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
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|svg/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error("Only image files (jpg, png, gif, webp, svg) are allowed"));
  },
});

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
    const { sku, name, slug, gender, category_id, price, currency, description, materials, details, packaging, status, inventory_mode, stock_quantity, images, colors, sizes, sub_category_ids } = req.body;

    if (!sku || !name || !slug || !gender || price === undefined) {
      return res.status(400).json({ success: false, error: { message: "Missing required fields: sku, name, slug, gender, price" } });
    }

    // Check unique constraints
    const existingSku = await prisma.product.findUnique({ where: { sku } });
    if (existingSku) return res.status(409).json({ success: false, error: { message: "SKU already exists" } });

    const existingSlug = await prisma.product.findUnique({ where: { slug } });
    if (existingSlug) return res.status(409).json({ success: false, error: { message: "Slug already exists" } });

    const product = await prisma.product.create({
      data: {
        sku, name, slug, gender,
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

    const { sku, name, slug, gender, category_id, price, currency, description, materials, details, packaging, status, inventory_mode, stock_quantity, images, colors, sizes, sub_category_ids } = req.body;

    // Check unique constraints if changed
    if (sku && sku !== existing.sku) {
      const dupSku = await prisma.product.findUnique({ where: { sku } });
      if (dupSku) return res.status(409).json({ success: false, error: { message: "SKU already exists" } });
    }
    if (slug && slug !== existing.slug) {
      const dupSlug = await prisma.product.findUnique({ where: { slug } });
      if (dupSlug) return res.status(409).json({ success: false, error: { message: "Slug already exists" } });
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        sku: sku || existing.sku,
        name: name || existing.name,
        slug: slug || existing.slug,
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
      },
    });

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
});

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

export default router;