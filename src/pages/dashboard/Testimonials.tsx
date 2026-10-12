import { useEffect, useState } from "react";
import { Plus, Edit, X, Upload, Trash2 } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import {
  adminGetTestimonials,
  adminCreateTestimonial,
  adminUpdateTestimonial,
  adminDeleteTestimonial,
} from "../../services/api";
import type { AdminTestimonial } from "../../services/api";

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<AdminTestimonial[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newReview, setNewReview] = useState("");
  const [newImage, setNewImage] = useState<File | null>(null);
  const [newPreview, setNewPreview] = useState("");

  const [editItem, setEditItem] = useState<AdminTestimonial | null>(null);
  const [editName, setEditName] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editReview, setEditReview] = useState("");
  const [editActive, setEditActive] = useState(true);
  const [editImage, setEditImage] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadTestimonials = async () => {
    setLoading(true);
    try {
      const data = await adminGetTestimonials();
      setTestimonials(data as AdminTestimonial[]);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadTestimonials(); }, []);

  const openCreate = () => {
    setNewName(""); setNewLocation(""); setNewReview(""); setNewImage(null); setNewPreview(""); setError("");
    setShowCreate(true);
  };

  const openEdit = (t: AdminTestimonial) => {
    setEditName(t.name); setEditLocation(t.location); setEditReview(t.review); setEditActive(t.is_active);
    setEditImage(null); setEditPreview(t.image_url); setError("");
    setEditItem(t);
  };

  const handlePickFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    currentPreview: string,
    setFile: (f: File | null) => void,
    setPreview: (url: string) => void
  ) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    if (currentPreview.startsWith("blob:")) URL.revokeObjectURL(currentPreview);
    setFile(file);
    setPreview(URL.createObjectURL(file));
    e.target.value = "";
  };

  const resetAndCloseModals = () => {
    [newPreview].filter((u) => u.startsWith("blob:")).forEach((u) => URL.revokeObjectURL(u));
    [editPreview].filter((u) => u.startsWith("blob:")).forEach((u) => URL.revokeObjectURL(u));
    setShowCreate(false);
    setEditItem(null);
  };

  const handleCreate = async () => {
    if (!newName.trim() || !newLocation.trim() || !newReview.trim()) {
      setError("Name, location and review are required.");
      return;
    }
    if (!newImage) {
      setError("Please upload a picture.");
      return;
    }
    setSaving(true); setError("");
    try {
      const fd = new FormData();
      fd.append("name", newName.trim());
      fd.append("location", newLocation.trim());
      fd.append("review", newReview.trim());
      fd.append("image", newImage);
      await adminCreateTestimonial(fd);
      resetAndCloseModals();
      loadTestimonials();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create testimonial");
    } finally { setSaving(false); }
  };

  const handleUpdate = async () => {
    if (!editItem) return;
    if (!editName.trim() || !editLocation.trim() || !editReview.trim()) {
      setError("Name, location and review are required.");
      return;
    }
    setSaving(true); setError("");
    try {
      const fd = new FormData();
      fd.append("name", editName.trim());
      fd.append("location", editLocation.trim());
      fd.append("review", editReview.trim());
      fd.append("is_active", String(editActive));
      if (editImage) fd.append("image", editImage);
      await adminUpdateTestimonial(editItem.id, fd);
      resetAndCloseModals();
      loadTestimonials();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update testimonial");
    } finally { setSaving(false); }
  };

  const handleDelete = async (t: AdminTestimonial) => {
    if (!window.confirm(`Delete testimonial from "${t.name}"? This cannot be undone.`)) return;
    try {
      await adminDeleteTestimonial(t.id);
      loadTestimonials();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout activePage="Testimonials">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Testimonials</h1>
            <p className="mt-1 text-gray-500 text-sm">Manage the client reviews shown on the website.</p>
          </div>
          <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2a2a2a] transition">
            <Plus size={16} /> Add Testimonial
          </button>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-400">
                <th className="px-5 py-3 font-medium">Picture</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Location</th>
                <th className="px-5 py-3 font-medium">Review</th>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-sm text-gray-400">Loading...</td></tr>
              ) : testimonials.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-sm text-gray-400">No testimonials yet.</td></tr>
              ) : (
                testimonials.map((t) => (
                  <tr key={t.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition">
                    <td className="px-5 py-3">
                      <div className="h-14 w-14 overflow-hidden rounded bg-gray-100">
                        <img src={t.image_url} alt={t.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                      </div>
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-800">{t.name}</td>
                    <td className="px-5 py-3 text-gray-500">{t.location}</td>
                    <td className="max-w-[320px] truncate px-5 py-3 text-gray-500 italic">"{t.review}"</td>
                    <td className="px-5 py-3 text-gray-500">{t.sort_order}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${t.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {t.is_active ? "Live" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <button onClick={() => openEdit(t)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition"><Edit size={14} />Edit</button>
                        <button onClick={() => handleDelete(t)} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition"><Trash2 size={14} />Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create modal */}
      {showCreate && (
        <Modal title="Add Testimonial" onClose={() => setShowCreate(false)} saving={saving} error={error} submitLabel="Create" onSubmit={handleCreate}>
          <FormField label="Client Name *">
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Mr. John Doe" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </FormField>
          <FormField label="Location *">
            <input value={newLocation} onChange={(e) => setNewLocation(e.target.value)} placeholder="e.g. New Delhi" className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </FormField>
          <FormField label="Review *">
            <textarea value={newReview} onChange={(e) => setNewReview(e.target.value)} rows={4} placeholder="What did your client say?" className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </FormField>
          <ImagePicker preview={newPreview} uploading={saving} onPick={(e) => handlePickFile(e, newPreview, setNewImage, setNewPreview)} helper="Required — square pictures look best." />
        </Modal>
      )}

      {/* Edit modal */}
      {editItem && (
        <Modal title="Edit Testimonial" onClose={() => setEditItem(null)} saving={saving} error={error} submitLabel="Save" onSubmit={handleUpdate}>
          <FormField label="Client Name *">
            <input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </FormField>
          <FormField label="Location *">
            <input value={editLocation} onChange={(e) => setEditLocation(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </FormField>
          <FormField label="Review *">
            <textarea value={editReview} onChange={(e) => setEditReview(e.target.value)} rows={4} className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </FormField>
          <FormField label="Visibility">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" checked={editActive} onChange={(e) => setEditActive(e.target.checked)} className="h-4 w-4 accent-[#1a1a1a]" />
              Show this testimonial on the website
            </label>
          </FormField>
          <ImagePicker preview={editPreview} uploading={saving} onPick={(e) => handlePickFile(e, editPreview, setEditImage, setEditPreview)} helper="Leave unchanged to keep the current picture." />
        </Modal>
      )}
    </DashboardLayout>
  );
}

function Modal({ title, children, onClose, saving, error, submitLabel, onSubmit }: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  saving: boolean;
  error: string;
  submitLabel: string;
  onSubmit: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-md mx-4 overflow-y-auto bg-white rounded-2xl shadow-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900" style={{ fontFamily: "var(--font-display)" }}>{title}</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100"><X size={18} className="text-gray-400" /></button>
        </div>
        <div className="space-y-4">
          {children}
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
          <button onClick={onSubmit} disabled={saving} className="px-4 py-2 text-sm font-medium text-white bg-[#1a1a1a] rounded-lg hover:bg-[#2a2a2a] disabled:opacity-50">
            {saving ? "Saving..." : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}

function ImagePicker({ preview, uploading, onPick, helper }: {
  preview: string;
  uploading: boolean;
  onPick: (e: React.ChangeEvent<HTMLInputElement>) => void;
  helper: string;
}) {
  return (
    <FormField label="Picture">
      <label className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition">
        <Upload size={16} />
        Choose File
        <input type="file" accept="image/*" onChange={onPick} className="hidden" disabled={uploading} />
      </label>
      {preview && (
        <img src={preview} alt="" className="mt-2 h-28 w-28 rounded-lg object-cover border" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
      )}
      <p className="mt-1 text-xs text-gray-400">{helper}</p>
    </FormField>
  );
}
