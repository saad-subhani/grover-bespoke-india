import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Save, Image, X } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetFounder, adminCreateFounder, adminUpdateFounder } from "../../services/api";

export default function FounderForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const founderId = id ? Number(id) : null;

  const [title, setTitle] = useState("Founder's Message");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [sortOrder, setSortOrder] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) { setLoading(false); return; }
    adminGetFounder(founderId!)
      .then((founder) => {
        setTitle(founder.title);
        setName(founder.name);
        setRole(founder.role);
        setMessage(founder.message);
        setPreview(founder.image_url || "");
        setSortOrder(String(founder.sort_order ?? ""));
        setIsActive(founder.is_active !== false);
      })
      .catch((err) => console.error("Failed to load founder:", err))
      .finally(() => setLoading(false));
  }, [isEdit, founderId]);

  const handlePickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setRemoveImage(false);
    e.target.value = "";
  };

  const handleClearImage = () => {
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview("");
    setRemoveImage(true);
  };

  const validate = () => {
    if (!name.trim()) { setError("Name is required"); return false; }
    if (!role.trim()) { setError("Role is required"); return false; }
    if (!message.trim()) { setError("Message is required"); return false; }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true); setError("");
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("name", name.trim());
      fd.append("role", role.trim());
      fd.append("message", message.trim());
      fd.append("is_active", String(isActive));
      if (sortOrder !== "") fd.append("sort_order", sortOrder);
      if (image) fd.append("image", image);
      if (isEdit && removeImage) fd.append("remove_image", "true");

      if (isEdit) {
        await adminUpdateFounder(founderId!, fd);
      } else {
        await adminCreateFounder(fd);
      }
      navigate("/dashboard/founders");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save founder");
    } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <DashboardLayout activePage="Founders">
        <div className="p-8 flex items-center justify-center min-h-[40vh]">
          <p className="text-sm uppercase tracking-widest text-gray-400">Loading...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activePage="Founders">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>
              {isEdit ? "Edit Founder" : "Add Founder"}
            </h1>
            <p className="mt-1 text-gray-500 text-sm">Founders appear as slides on the About page.</p>
          </div>
          <a href="/dashboard/founders">
            <button className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition">Cancel</button>
          </a>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6 max-w-3xl">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Founder's Message"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Paavni Grover"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
            <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Co-Founder, Grover Bespoke"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={6} placeholder="The quote shown on the slide"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400 resize-y" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Photo</label>
            <div className="flex items-center gap-4">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition">
                <Image size={16} />
                {image ? "Choose Another" : "Choose Photo"}
                <input type="file" accept="image/*" onChange={handlePickFile} className="hidden" disabled={saving} />
              </label>
              {preview && (
                <div className="relative">
                  <img src={preview} alt="Founder preview" className="h-20 w-20 rounded-full object-cover border" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  <button type="button" onClick={handleClearImage} className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 transition" title="Remove photo">
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>
            <p className="mt-1 text-xs text-gray-400">{isEdit ? "Leave unchanged to keep the current photo." : "Optional. When empty, the site uses its default founder image."}</p>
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
                Show this founder on the website
              </label>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <a href="/dashboard/founders">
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
