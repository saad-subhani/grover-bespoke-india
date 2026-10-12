import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Edit, Trash2, ChevronDown, X, Image } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetProducts, adminGetProduct, adminToggleProductStatus, adminDeleteProduct } from "../../services/api";

interface ProductRow {
  id: number;
  sku: string;
  name: string;
  slug: string;
  gender: string;
  category_name: string | null;
  price: number;
  currency: string;
  status: string;
  inventory_mode: string;
  stock_quantity: number | null;
  image_url: string | null;
}

export default function Products() {
  const navigate = useNavigate();
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [galleryProduct, setGalleryProduct] = useState<{ id: number; name: string; images: { id: number; image_url: string; sort_order: number }[] } | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (statusFilter !== "All") params.status = statusFilter;
      const res = await adminGetProducts(params);
      setProducts(res.data as ProductRow[]);
    } catch (err) {
      console.error("Failed to load products:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [statusFilter]);

  const handleSearch = () => {
    loadProducts();
  };

  const handleToggleStatus = async (id: number, current: string) => {
    const newStatus = current === "active" ? "inactive" : "active";
    try {
      await adminToggleProductStatus(id, newStatus);
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p)));
    } catch (err) {
      console.error("Failed to toggle status:", err);
    }
  };

  const handleViewGallery = async (id: number, name: string) => {
    try {
      const data: any = await adminGetProduct(id);
      setGalleryProduct({ id, name, images: data.images || [] });
    } catch { /* ignore */ }
  };

  const handleDelete = async (id: number) => {
    try {
      await adminDeleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setDeleteConfirm(null);
    } catch (err) {
      console.error("Failed to delete product:", err);
    }
  };

  return (
    <DashboardLayout activePage="Products">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Products</h1>
            <p className="mt-1 text-gray-500 text-sm">Manage your product catalog, inventory, and pricing.</p>
          </div>
          <button
            onClick={() => navigate("/dashboard/products/new")}
            className="flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2a2a2a] transition"
          >
            <Plus size={16} />
            Add Product
          </button>
        </div>

        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex-1 max-w-[320px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400"
            />
          </div>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-4 pr-9 text-sm outline-none transition focus:border-gray-400"
            >
              <option>All</option>
              <option>active</option>
              <option>inactive</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-400">
                <th className="px-5 py-3 font-medium">Image</th>
                <th className="px-5 py-3 font-medium">Name / SKU</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Inventory</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-gray-400">Loading...</td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-gray-400">No products found.</td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition">
                    <td className="px-5 py-3">
                      <button type="button" onClick={() => handleViewGallery(product.id, product.name)} className="block">
                        <div className="h-12 w-10 overflow-hidden rounded bg-gray-100 hover:ring-2 hover:ring-gray-300 transition">
                          {product.image_url ? (
                            <img src={product.image_url} alt={product.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-gray-400">—</div>
                          )}
                        </div>
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-800">{product.name}</p>
                      <p className="text-xs text-gray-400">{product.sku}</p>
                    </td>
                    <td className="px-5 py-3 text-gray-600">{product.category_name || "—"}</td>
                    <td className="px-5 py-3 font-medium text-gray-800">₹{product.price.toLocaleString()}</td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => handleToggleStatus(product.id, product.status)}
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium transition ${
                          product.status === "active"
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-red-100 text-red-700 hover:bg-red-200"
                        }`}
                      >
                        {product.status}
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      {product.inventory_mode === "unlimited" ? (
                        <span className="text-xs text-gray-500">Unlimited</span>
                      ) : (
                        <span className={`text-xs font-medium ${(product.stock_quantity ?? 0) < 5 ? "text-red-600" : "text-gray-700"}`}>
                          {product.stock_quantity} in stock
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/dashboard/products/${product.id}/edit`)}
                          className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition"
                        >
                          <Edit size={14} />
                          Edit
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(product.id)}
                          className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {galleryProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setGalleryProduct(null)} />
          <div className="relative w-full max-w-2xl mx-4 bg-white rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900" style={{ fontFamily: "var(--font-display)" }}>{galleryProduct.name}</h3>
              <button onClick={() => setGalleryProduct(null)} className="p-1 rounded-lg hover:bg-gray-100"><X size={18} className="text-gray-400" /></button>
            </div>
            {galleryProduct.images.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12 text-gray-400">
                <Image size={40} strokeWidth={1.5} />
                <p className="text-sm">No images for this product.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {galleryProduct.images.map((img) => (
                  <div key={img.id} className="group relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                    <img src={img.image_url} alt="" loading="lazy" decoding="async" className="h-32 w-full object-cover" />
                    {img.sort_order === 0 && <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">Featured</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {deleteConfirm !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative w-full max-w-md mx-4 bg-white rounded-2xl shadow-2xl p-6">
            <h3 className="text-lg font-semibold text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Delete Product</h3>
            <p className="mt-2 text-sm text-gray-500">Are you sure you want to delete this product? This action cannot be undone.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}