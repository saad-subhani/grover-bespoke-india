import { useEffect, useState } from "react";
import { Search, Plus, Edit, X, ChevronDown, Upload, Trash2 } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetCategories, adminCreateCategory, adminUpdateCategory, adminUploadCategoryImage } from "../../services/api";

interface CategoryRow {
  id: number;
  name: string;
  slug: string;
  imageUrl: string | null;
  gender: string;
  parentId: number | null;
  children?: CategoryRow[];
}

export default function Categories() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editCat, setEditCat] = useState<CategoryRow | null>(null);
  const [editName, setEditName] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [uploadingCatImage, setUploadingCatImage] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newGender, setNewGender] = useState("male");
  const [newParentId, setNewParentId] = useState<number | "">("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await adminGetCategories();
      setCategories(data as CategoryRow[]);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadCategories(); }, []);

  const openEdit = (cat: CategoryRow) => {
    setEditCat(cat);
    setEditName(cat.name);
    setEditImageUrl(cat.imageUrl || "");
    setError("");
  };

  const handleSave = async () => {
    if (!editCat) return;
    setSaving(true); setError("");
    try {
      await adminUpdateCategory(editCat.id, { name: editName, slug: editCat.slug, gender: editCat.gender, image_url: editImageUrl || null, parent_id: editCat.parentId });
      setEditCat(null);
      loadCategories();
    } catch (err: any) { setError(err?.message || "Failed to update category"); }
    finally { setSaving(false); }
  };

  const handleUploadCatImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editCat) return;
    setUploadingCatImage(true);
    try {
      await adminUploadCategoryImage(editCat.id, file);
      const data = await adminGetCategories() as CategoryRow[];
      const updated = data.find((c: CategoryRow) => c.id === editCat.id);
      if (updated) {
        setEditCat(updated);
        setEditImageUrl(updated.imageUrl || "");
        setCategories(data);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setUploadingCatImage(false);
      e.target.value = "";
    }
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.slug.toLowerCase().includes(search.toLowerCase())
  );

  const topLevel = filtered.filter((c) => !c.parentId);
  const children = filtered.filter((c) => c.parentId);

  return (
    <DashboardLayout activePage="Categories">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Categories</h1>
            <p className="mt-1 text-gray-500 text-sm">Manage product categories and subcategories.</p>
          </div>
          <button onClick={() => { setNewName(""); setNewGender("male"); setNewParentId(""); setShowCreate(true); }} className="flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2a2a2a] transition">
            <Plus size={16} /> Add Category
          </button>
        </div>

        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex-1 max-w-[320px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400" />
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-400">
                <th className="px-5 py-3 font-medium">Image</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Slug</th>
                <th className="px-5 py-3 font-medium">Gender</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Parent</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-sm text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-sm text-gray-400">No categories found.</td></tr>
              ) : (
                topLevel.map((cat) => {
                  const subCats = children.filter((c) => c.parentId === cat.id);
                  return (
                    <tr key={cat.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition">
                      <td className="px-5 py-3">
                        <div className="h-12 w-14 overflow-hidden rounded bg-gray-100">
                          {cat.imageUrl ? (
                            <img src={cat.imageUrl} alt={cat.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xs text-gray-400">—</div>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3 font-medium text-gray-800">{cat.name}</td>
                      <td className="px-5 py-3 text-gray-500 font-mono text-xs">{cat.slug}</td>
                      <td className="px-5 py-3">
                        <span className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">{cat.gender}</span>
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-block rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">Parent</span>
                      </td>
                      <td className="px-5 py-3 text-gray-400">—</td>
                      <td className="px-5 py-3">
                        <button onClick={() => openEdit(cat)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition"><Edit size={14} />Edit</button>
                      </td>
                    </tr>
                  );
                }).concat(
                  children.map((cat) => {
                    const parent = topLevel.find((p) => p.id === cat.parentId);
                    return (
                      <tr key={cat.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition bg-gray-50/50">
                        <td className="px-5 py-3">
                          <div className="h-12 w-14 overflow-hidden rounded bg-gray-100">
                            {cat.imageUrl ? (
                              <img src={cat.imageUrl} alt={cat.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full items-center justify-center text-xs text-gray-400">—</div>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3 font-medium text-gray-800 pl-8">↳ {cat.name}</td>
                        <td className="px-5 py-3 text-gray-500 font-mono text-xs">{cat.slug}</td>
                        <td className="px-5 py-3">
                          <span className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">{cat.gender}</span>
                        </td>
                        <td className="px-5 py-3">
                          <span className="inline-block rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">Sub</span>
                        </td>
                        <td className="px-5 py-3 text-gray-500 text-xs">{parent?.name || "—"}</td>
                        <td className="px-5 py-3">
                          <button onClick={() => openEdit(cat)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition"><Edit size={14} />Edit</button>
                        </td>
                      </tr>
                    );
                  })
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowCreate(false)} />
          <div className="relative w-full max-w-md mx-4 bg-white rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900" style={{ fontFamily: "var(--font-display)" }}>New Category</h3>
              <button onClick={() => setShowCreate(false)} className="p-1 rounded-lg hover:bg-gray-100"><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-4">
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                <select value={newGender} onChange={(e) => setNewGender(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400">
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Parent Category</label>
                <select value={newParentId} onChange={(e) => setNewParentId(e.target.value ? Number(e.target.value) : "")} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400">
                  <option value="">None (top-level category)</option>
                  {topLevel.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button onClick={async () => {
                if (!newName.trim()) { setError("Category name is required"); return; }
                setSaving(true); setError("");
                try {
                  const slug = newName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                  await adminCreateCategory({ name: newName.trim(), slug, gender: newGender, parent_id: newParentId || null });
                  setShowCreate(false);
                  setNewName(""); setNewGender("male"); setNewParentId("");
                  loadCategories();
                } catch (err: any) { setError(err?.message || "Failed to create category"); }
                finally { setSaving(false) }
              }} disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-[#1a1a1a] rounded-lg hover:bg-[#2a2a2a] disabled:opacity-50">
                {saving ? "Creating..." : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {editCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setEditCat(null)} />
          <div className="relative w-full max-w-md mx-4 bg-white rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Edit Category</h3>
              <button onClick={() => setEditCat(null)} className="p-1 rounded-lg hover:bg-gray-100"><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="space-y-4">
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                <input value={editImageUrl} onChange={(e) => setEditImageUrl(e.target.value)} placeholder="https://..." className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Or Upload Image</label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition">
                  <Upload size={16} />
                  {uploadingCatImage ? "Uploading..." : "Choose File"}
                  <input type="file" accept="image/*" onChange={handleUploadCatImage} className="hidden" disabled={uploadingCatImage} />
                </label>
              </div>
              {(editImageUrl || editCat?.imageUrl) && (
                <div>
                  <img src={editImageUrl || editCat.imageUrl || ""} alt="" loading="lazy" decoding="async" className="mt-1 h-24 w-32 rounded-lg object-cover border" onError={(e) => { (e.target as HTMLImageElement).style.display = "none" }} />
                </div>
              )}
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setEditCat(null)} className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-[#1a1a1a] rounded-lg hover:bg-[#2a2a2a]">Save</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}