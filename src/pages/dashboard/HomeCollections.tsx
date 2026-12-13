import { useCallback, useEffect, useState } from "react";
import { Edit, Eye, EyeOff, ImagePlus, Plus, Trash2, Upload, X } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import {
  adminCreateCollection,
  adminDeleteCollection,
  adminGetCollections,
  adminUpdateCollection,
} from "../../services/api";
import type { Collection } from "../../services/api";

type GenderFilter = "all" | "male" | "female";

interface CollectionForm {
  id: number | null;
  name: string;
  gender: "male" | "female";
  sortOrder: string;
  isActive: boolean;
  image: File | null;
  preview: string;
  removeImage: boolean;
}

const emptyForm = (gender: "male" | "female", sortOrder: number): CollectionForm => ({
  id: null,
  name: "",
  gender,
  sortOrder: String(sortOrder),
  isActive: true,
  image: null,
  preview: "",
  removeImage: false,
});

const fieldClass = "w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-gray-400";

export default function HomeCollections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<CollectionForm | null>(null);

  useEffect(() => {
    let active = true;
      adminGetCollections(genderFilter === "all" ? undefined : genderFilter)
      .then((data) => {
        if (!active) return;
        setCollections(data);
        setError("");
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load home collections.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [genderFilter]);

  const loadCollections = useCallback(async () => {
    try {
      const data = await adminGetCollections(genderFilter === "all" ? undefined : genderFilter);
      setCollections(data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load home collections.");
    } finally {
      setLoading(false);
    }
  }, [genderFilter]);

  const openCreate = () => {
    const gender = genderFilter === "female" ? "female" : "male";
    const nextSortOrder = collections
      .filter((item) => item.gender === gender)
      .reduce((max, item) => Math.max(max, item.sort_order), -1) + 1;
    setError("");
    setForm(emptyForm(gender, nextSortOrder));
  };

  const openEdit = (item: Collection) => {
    setError("");
    setForm({
      id: item.id,
      name: item.name,
      gender: item.gender === "female" ? "female" : "male",
      sortOrder: String(item.sort_order),
      isActive: item.is_active !== false,
      image: null,
      preview: item.image_url || "",
      removeImage: false,
    });
  };

  const closeForm = () => {
    if (form?.preview.startsWith("blob:")) URL.revokeObjectURL(form.preview);
    setForm(null);
    setError("");
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !form) return;
    if (form.preview.startsWith("blob:")) URL.revokeObjectURL(form.preview);
    setForm({ ...form, image: file, preview: URL.createObjectURL(file), removeImage: false });
  };

  const handleRemoveImage = () => {
    if (!form) return;
    if (form.preview.startsWith("blob:")) URL.revokeObjectURL(form.preview);
    setForm({ ...form, image: null, preview: "", removeImage: form.id !== null });
  };

  const handleSave = async () => {
    if (!form) return;
    if (!form.name.trim()) {
      setError("Please enter a collection name.");
      return;
    }
    if (!form.id && !form.image) {
      setError("Please upload an image for this collection.");
      return;
    }
    const sortOrder = Number(form.sortOrder);
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      setError("Display order must be a whole number of zero or greater.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload = new FormData();
      payload.append("name", form.name.trim());
      payload.append("gender", form.gender);
      payload.append("sort_order", String(sortOrder));
      payload.append("is_active", String(form.isActive));
      if (form.image) payload.append("image", form.image);
      if (form.removeImage) payload.append("remove_image", "true");

      if (form.id) await adminUpdateCollection(form.id, payload);
      else await adminCreateCollection(payload);

      closeForm();
      setLoading(true);
      await loadCollections();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save this collection.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Collection) => {
    if (!window.confirm(`Delete “${item.name}” from the home collections? This cannot be undone.`)) return;
    setError("");
    try {
      await adminDeleteCollection(item.id);
      setLoading(true);
      await loadCollections();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete this collection.");
    }
  };

  const visibleCount = collections.filter((item) => item.is_active !== false).length;

  return (
    <DashboardLayout activePage="Home Collections">
      <div className="p-4 sm:p-8">
        <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-light text-gray-900 sm:text-3xl" style={{ fontFamily: "var(--font-display)" }}>
              Home Collections
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Manage the images in the Men’s and Women’s collection mosaics. Active items are shown in display order; only the first six per gender appear on the home page.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#2a2a2a]"
          >
            <Plus size={16} /> Add Collection
          </button>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2" role="tablist" aria-label="Filter home collections by gender">
            {(["all", "male", "female"] as const).map((gender) => (
              <button
                key={gender}
                type="button"
                role="tab"
                aria-selected={genderFilter === gender}
                onClick={() => {
                  setLoading(true);
                  setGenderFilter(gender);
                }}
                className={`rounded-full px-4 py-2 text-sm transition ${genderFilter === gender ? "bg-[#1a1a1a] text-white" : "bg-white text-gray-600 hover:bg-gray-100"}`}
              >
                {gender === "all" ? "All" : gender === "male" ? "Men" : "Women"}
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-500">
            {visibleCount} active {genderFilter === "female" ? "women’s" : genderFilter === "male" ? "men’s" : "home"} collection{visibleCount === 1 ? "" : "s"}
          </p>
        </div>

        {error && !form && (
          <div className="mb-4 flex items-center justify-between gap-4 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>
            <button type="button" onClick={() => { setLoading(true); void loadCollections(); }} className="font-medium underline">Retry</button>
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-400">Loading home collections…</div>
        ) : collections.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <ImagePlus className="mx-auto mb-3 text-gray-400" size={28} />
            <p className="text-sm font-medium text-gray-700">No home collections found.</p>
            <p className="mt-1 text-sm text-gray-500">Add a collection and upload an image to show it in the home page mosaic.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {collections.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="relative aspect-[4/3] bg-gray-100">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-400">
                      <ImagePlus size={28} />
                      <span className="text-xs">No image uploaded</span>
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-white">
                    Order {item.sort_order + 1}
                  </span>
                  <span className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-medium ${item.is_active === false ? "bg-white/90 text-gray-600" : "bg-emerald-600/90 text-white"}`}>
                    {item.is_active === false ? "Hidden" : "Live"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-gray-900">{item.name}</h2>
                    <p className="mt-1 text-xs capitalize text-gray-500">{item.gender === "female" ? "Women’s" : "Men’s"} collection</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`} className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900">
                      <Edit size={16} />
                    </button>
                    <button type="button" onClick={() => void handleDelete(item)} aria-label={`Delete ${item.name}`} className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {form && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4">
            <button type="button" aria-label="Close collection form" onClick={closeForm} className="absolute inset-0 bg-black/50" />
            <div role="dialog" aria-modal="true" aria-labelledby="collection-form-title" className="relative z-10 my-auto max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 id="collection-form-title" className="text-lg font-semibold text-gray-900">{form.id ? "Edit Collection" : "Add Home Collection"}</h2>
                  <p className="mt-1 text-xs text-gray-500">This item appears in the selected gender’s home page mosaic.</p>
                </div>
                <button type="button" onClick={closeForm} aria-label="Close" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"><X size={18} /></button>
              </div>

              <div className="space-y-4">
                {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">Collection name *</span>
                  <input autoFocus value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={fieldClass} placeholder="e.g. Wedding Suits" />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">Gender</span>
                    <select value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value as "male" | "female" })} className={fieldClass}>
                      <option value="male">Men</option>
                      <option value="female">Women</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">Display order</span>
                    <input type="number" min="0" step="1" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })} className={fieldClass} />
                  </label>
                </div>

                <div>
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">Image {form.id ? "" : "*"}</span>
                  {form.preview ? (
                    <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                      <img src={form.preview} alt="Collection preview" className="h-48 w-full object-cover" />
                      <button type="button" onClick={handleRemoveImage} className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1.5 text-xs font-medium text-gray-700 shadow hover:text-red-600">
                        <X size={14} /> Remove image
                      </button>
                    </div>
                  ) : (
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center transition hover:border-gray-500 hover:bg-gray-100">
                      <Upload className="mb-2 text-gray-400" size={20} />
                      <span className="text-sm font-medium text-gray-700">Choose an image</span>
                      <span className="mt-1 text-xs text-gray-500">JPG, PNG, WebP or other image format</span>
                      <input type="file" accept="image/*" onChange={handleImageChange} className="sr-only" />
                    </label>
                  )}
                  {form.preview && (
                    <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                      <input type="file" accept="image/*" onChange={handleImageChange} className="sr-only" />
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium hover:bg-gray-50"><Upload size={14} /> Replace image</span>
                    </label>
                  )}
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                  <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="h-4 w-4 accent-[#1a1a1a]" />
                  Show this collection on the home page
                  {form.isActive ? <Eye size={15} className="text-emerald-600" /> : <EyeOff size={15} className="text-gray-400" />}
                </label>
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button type="button" onClick={closeForm} disabled={saving} className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50">Cancel</button>
                <button type="button" onClick={() => void handleSave()} disabled={saving} className="rounded-lg bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2a2a2a] disabled:opacity-50">
                  {saving ? "Saving…" : form.id ? "Save changes" : "Add collection"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
