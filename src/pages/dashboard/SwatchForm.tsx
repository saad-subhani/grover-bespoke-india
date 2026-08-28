import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Save, Image, ImagePlus } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetFabricCategory, adminCreateFabricCategory, adminUpdateFabricCategory } from "../../services/api";

export default function SwatchForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const itemId = id ? Number(id) : null;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [existingImage, setExistingImage] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) { setLoading(false); return; }
    adminGetFabricCategory(itemId!)
      .then((item) => {
        setTitle(item.title);
        setDescription(item.description);
        setExistingImage(item.image_url || "");
        setPreview(item.image_url || "");
        setSortOrder(String(item.sort_order ?? ""));
        setIsActive(item.is_active !== false);
      })
      .catch((err) => console.error("Failed to load fabric category:", err))
      .finally(() => setLoading(false));
  }, [isEdit, itemId]);

  const handlePickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(URL.createObjectURL(file));
    e.target.value = "";
  };

  const validate = () => {
    if (!title.trim()) { setError("Title is required"); return false; }
    if (!description.trim()) { setError("Description is required"); return false; }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true); setError("");
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("description", description.trim());
      fd.append("is_active", String(isActive));
      if (sortOrder !== "") fd.append("sort_order", sortOrder);
      if (image) fd.append("image", image);

      if (isEdit) {
        await adminUpdateFabricCategory(itemId!, fd);
      } else {
        await adminCreateFabricCategory(fd);
      }
      navigate("/dashboard/swatches");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save swatch");
    } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <DashboardLayout activePage="Swatches">
        <div className="p-8 flex items-center justify-center min-h-[40vh]">
          <p className="text-sm uppercase tracking-widest text-gray-400">Loading...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activePage="Swatches">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>
              {isEdit ? "Edit Swatch" : "Add Swatch"}
            </h1>
            <p className="mt-1 text-gray-500 text-sm">Fabric category card shown in the Sample Swatches section.</p>
          </div>
          <a href="/dashboard/swatches">
            <button className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition">Cancel</button>
          </a>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6 max-w-3xl">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Wedding Wear"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={500}
              placeholder="Short description shown on the swatch card"
              className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
            <p className="mt-1 text-xs text-gray-400">{description.length}/500</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Swatch Image</label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition">
              <ImagePlus size={16} />
              {image ? image.name : "Choose Image"}
              <input type="file" accept="image/*" onChange={handlePickFile} className="hidden" disabled={saving} />
            </label>
            <p className="mt-1 text-xs text-gray-400">{isEdit ? "Leave unchanged to keep the current image." : "A transparent fabric swatch image works best."}</p>
            {preview && (
              <img src={preview} alt="Preview" className="mt-2 h-32 w-24 rounded-lg object-cover border" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
              <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} placeholder="auto"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Visibility</label>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 pt-2">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 accent-[#1a1a1a]" />
                Show this swatch on the website
              </label>
            </div>
          </div>

          {existingImage && !image && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-500 flex items-center gap-2">
              <Image size={14} /> Current image: {existingImage}
            </div>
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <a href="/dashboard/swatches">
              <button type="button" className="px-5 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition">Cancel</button>
            </a>
            <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#1a1a1a] rounded-lg hover:bg-[#2a2a2a] disabled:opacity-50">
              <Save size={16} /> {saving ? "Saving..." : (isEdit ? "Update" : "Create")}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
