import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, X, Image, Upload, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import RichTextEditor from "../../components/RichTextEditor";
import { adminGetProduct, adminCreateProduct, adminUpdateProduct, adminGetCategories, adminUploadProductImages, adminDeleteProductImage, adminReorderProductImages } from "../../services/api";

interface ColorRow {
  name: string;
  code: string;
  image_url: string;
  is_default: boolean;
}

interface SizeRow {
  size_label: string;
  is_available: boolean;
}

interface GalleryImage {
  id: number;
  image_url: string;
  sort_order: number;
}

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState("");

  // Form fields
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [gender, setGender] = useState("male");
  const [categoryId, setCategoryId] = useState<number | "">("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [description, setDescription] = useState("");
  const [materials, setMaterials] = useState("");
  const [details, setDetails] = useState("");
  const [packaging, setPackaging] = useState("");
  const [status, setStatus] = useState("active");
  const [inventoryMode, setInventoryMode] = useState("unlimited");
  const [stockQuantity, setStockQuantity] = useState("0");
  const [colors, setColors] = useState<ColorRow[]>([]);
  const [sizes, setSizes] = useState<SizeRow[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    adminGetCategories().then((cats) => setCategories(cats as { id: number; name: string }[])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) return;
    adminGetProduct(Number(id))
      .then((data: any) => {
        setSku(data.sku || "");
        setName(data.name || "");
        setSlug(data.slug || "");
        setGender(data.gender || "male");
        setCategoryId(data.category_id || "");
        setPrice(String(data.price || ""));
        setCurrency(data.currency || "INR");
        setDescription(data.description || "");
        setMaterials(data.materials || "");
        setDetails(data.details || "");
        setPackaging(data.packaging || "");
        setStatus(data.status || "active");
        setInventoryMode(data.inventory_mode || "unlimited");
        setStockQuantity(String(data.stock_quantity ?? "0"));
        setColors(data.colors?.map((c: any) => ({ name: c.name, code: c.code, image_url: c.image_url || "", is_default: c.is_default })) || []);
        setSizes(data.sizes?.map((s: any) => ({ size_label: s.size_label, is_available: s.is_available })) || []);
        setGalleryImages(data.images?.map((img: any) => ({ id: img.id, image_url: img.image_url, sort_order: img.sort_order })) || []);
      })
      .catch(() => setError("Failed to load product"))
      .finally(() => setLoading(false));
  }, [id]);

  const autoSlug = (val: string) => {
    if (!isEdit || !slug) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    }
  };

  const addColor = () => setColors([...colors, { name: "", code: "", image_url: "", is_default: false }]);
  const removeColor = (i: number) => setColors(colors.filter((_, idx) => idx !== i));

  const addSize = () => setSizes([...sizes, { size_label: "", is_available: true }]);
  const removeSize = (i: number) => setSizes(sizes.filter((_, idx) => idx !== i));

  const handleUploadImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files.length || !id) return;
    setUploading(true);
    try {
      await adminUploadProductImages(Number(id), Array.from(files));
      const data: any = await adminGetProduct(Number(id));
      setGalleryImages(data.images?.map((img: any) => ({ id: img.id, image_url: img.image_url, sort_order: img.sort_order })) || []);
    } catch (err: any) {
      setError(err.message || "Failed to upload images");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteImage = async (imageId: number) => {
    if (!id) return;
    try {
      await adminDeleteProductImage(Number(id), imageId);
      setGalleryImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err: any) {
      setError(err.message || "Failed to delete image");
    }
  };

  const handleReorderImage = async (imageId: number, direction: "up" | "down") => {
    const idx = galleryImages.findIndex((img) => img.id === imageId);
    if (idx < 0) return;
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= galleryImages.length) return;
    const reordered = [...galleryImages];
    [reordered[idx], reordered[swapIdx]] = [reordered[swapIdx], reordered[idx]];
    const withOrder = reordered.map((img, i) => ({ ...img, sort_order: i }));
    setGalleryImages(withOrder);
    try {
      await adminReorderProductImages(Number(id), withOrder.map((img) => img.id));
    } catch (err: any) {
      setError(err.message || "Failed to reorder images");
      setGalleryImages(galleryImages);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload: Record<string, unknown> = {
      sku,
      name,
      slug,
      gender,
      category_id: categoryId || null,
      price: Number(price),
      currency,
      description: description || null,
      materials: materials || null,
      details: details || null,
      packaging: packaging || null,
      status,
      inventory_mode: inventoryMode,
      stock_quantity: inventoryMode === "tracked" ? Number(stockQuantity) : null,
      colors: colors.filter((c) => c.name),
      sizes: sizes.filter((s) => s.size_label),
    };

    try {
      if (isEdit) {
        await adminUpdateProduct(Number(id), payload);
      } else {
        await adminCreateProduct(payload);
      }
      navigate("/dashboard/products");
    } catch (err: any) {
      setError(err.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout activePage="Products">
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-black" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activePage="Products">
      <div className="p-8">
        <button
          onClick={() => navigate("/dashboard/products")}
          className="mb-6 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition"
        >
          <ArrowLeft size={16} />
          Back to Products
        </button>

        <h1 className="text-3xl font-light text-gray-900 mb-8" style={{ fontFamily: "var(--font-display)" }}>
          {isEdit ? "Edit Product" : "Add Product"}
        </h1>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
          {/* Basics */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Basics</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input value={name} onChange={(e) => { setName(e.target.value); autoSlug(e.target.value); }} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
                <input value={sku} onChange={(e) => setSku(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                <input value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : "")} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400">
                  <option value="">None</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                  <input type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" required />
                </div>
                <div className="w-24">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                  <input value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Content</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <RichTextEditor value={description} onChange={setDescription} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Materials</label>
                <RichTextEditor value={materials} onChange={setMaterials} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Details</label>
                <RichTextEditor value={details} onChange={setDetails} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Packaging</label>
                <RichTextEditor value={packaging} onChange={setPackaging} />
              </div>
            </div>
          </div>

          {/* Colors */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-800">Colors</h2>
              <button type="button" onClick={addColor} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
                <Plus size={14} /> Add Color
              </button>
            </div>
            {colors.map((color, i) => (
              <div key={i} className="flex items-center gap-2 mb-2">
                <input value={color.name} onChange={(e) => { const c = [...colors]; c[i].name = e.target.value; setColors(c); }} placeholder="Name" className="flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-gray-400" />
                <input value={color.code} onChange={(e) => { const c = [...colors]; c[i].code = e.target.value; setColors(c); }} placeholder="Code" className="w-24 rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-gray-400" />
                <label className="flex items-center gap-1 text-xs text-gray-500">
                  <input type="checkbox" checked={color.is_default} onChange={(e) => { const c = [...colors]; c[i].is_default = e.target.checked; setColors(c); }} />
                  Default
                </label>
                <button type="button" onClick={() => removeColor(i)} className="text-red-400 hover:text-red-600"><X size={14} /></button>
              </div>
            ))}
          </div>

          {/* Sizes */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-800">Sizes</h2>
              <button type="button" onClick={addSize} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
                <Plus size={14} /> Add Size
              </button>
            </div>
            {sizes.map((size, i) => (
              <div key={i} className="flex items-center gap-2 mb-2">
                <input value={size.size_label} onChange={(e) => { const s = [...sizes]; s[i].size_label = e.target.value; setSizes(s); }} placeholder="e.g. 48" className="w-24 rounded-lg border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-gray-400" />
                <label className="flex items-center gap-1 text-xs text-gray-500">
                  <input type="checkbox" checked={size.is_available} onChange={(e) => { const s = [...sizes]; s[i].is_available = e.target.checked; setSizes(s); }} />
                  Available
                </label>
                <button type="button" onClick={() => removeSize(i)} className="text-red-400 hover:text-red-600"><X size={14} /></button>
              </div>
            ))}
          </div>

          {/* Images */}
          {isEdit && (
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-medium text-gray-800">Product Images</h2>
                <label className="flex cursor-pointer items-center gap-1 rounded-lg bg-[#1a1a1a] px-3 py-1.5 text-sm text-white hover:bg-[#2a2a2a] transition">
                  <Upload size={14} />
                  {uploading ? "Uploading..." : "Upload Images"}
                  <input type="file" multiple accept="image/*" onChange={handleUploadImages} className="hidden" disabled={uploading} />
                </label>
              </div>
              {galleryImages.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-8 text-gray-400">
                  <Image size={32} strokeWidth={1.5} />
                  <p className="text-sm">No images yet. Upload product photos above.</p>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-6">
                  {galleryImages.map((img, i) => (
                    <div key={img.id} className="group relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                      <img src={img.image_url} alt="" className="h-24 w-full object-cover" />
                      <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/40 opacity-0 group-hover:opacity-100 transition">
                        <button type="button" onClick={() => handleReorderImage(img.id, "up")} disabled={i === 0} className="rounded bg-white/80 p-1 text-gray-700 hover:bg-white disabled:opacity-30"><ChevronUp size={14} /></button>
                        <button type="button" onClick={() => handleReorderImage(img.id, "down")} disabled={i === galleryImages.length - 1} className="rounded bg-white/80 p-1 text-gray-700 hover:bg-white disabled:opacity-30"><ChevronDown size={14} /></button>
                        <button type="button" onClick={() => handleDeleteImage(img.id)} className="rounded bg-red-500/80 p-1 text-white hover:bg-red-600"><Trash2 size={14} /></button>
                      </div>
                      {i === 0 && <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">Featured</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Status & Inventory */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Status & Inventory</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Inventory Mode</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="inv" checked={inventoryMode === "unlimited"} onChange={() => setInventoryMode("unlimited")} />
                    Unlimited
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="radio" name="inv" checked={inventoryMode === "tracked"} onChange={() => setInventoryMode("tracked")} />
                    Track Stock
                  </label>
                </div>
              </div>
              {inventoryMode === "tracked" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
                  <input type="number" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} className="w-32 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 pb-8">
            <button type="submit" disabled={saving} className="rounded-lg bg-[#1a1a1a] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#2a2a2a] transition disabled:opacity-50">
              {saving ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
            </button>
            <button type="button" onClick={() => navigate("/dashboard/products")} className="text-sm text-gray-500 hover:text-gray-800 transition">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}