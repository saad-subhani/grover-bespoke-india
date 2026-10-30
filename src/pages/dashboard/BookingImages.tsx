import { useEffect, useState } from "react";
import { Check, ImagePlus, Save } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import {
  adminGetBookingSectionImages,
  adminUpdateBookingSectionImages,
  adminUploadImage,
  type BookingSectionImages,
} from "../../services/api";

type ImageSlot = "top_image_url" | "left_image_url" | "bottom_image_url";

const slots: { key: ImageSlot; title: string; description: string }[] = [
  { key: "top_image_url", title: "Top image", description: "Desktop only; positioned at the upper-right of the booking section." },
  { key: "left_image_url", title: "Left image", description: "Shown on desktop and mobile." },
  { key: "bottom_image_url", title: "Bottom image", description: "Shown on desktop and mobile." },
];

export default function BookingImages() {
  const [images, setImages] = useState<BookingSectionImages>({
    top_image_url: "/collections/artboard3.png",
    left_image_url: "/collections/artboard1.png",
    bottom_image_url: "/collections/artboard2.png",
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<ImageSlot | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    adminGetBookingSectionImages()
      .then((data) => { if (active) setImages(data); })
      .catch((err) => { if (active) setError(err.message || "Failed to load booking images"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const handleUpload = async (slot: ImageSlot, file: File | undefined) => {
    if (!file) return;
    setUploading(slot);
    setError("");
    setSaved(false);
    try {
      const url = await adminUploadImage(file);
      setImages((current) => ({ ...current, [slot]: url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const updated = await adminUpdateBookingSectionImages(images);
      setImages(updated);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save booking images");
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout activePage="Booking Images">
      <div className="p-8">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Booking section images</h1>
            <p className="mt-2 max-w-2xl text-sm text-gray-500">
              Manage the three images in the pre-footer booking section. The top image is hidden on phones; the left and bottom images remain visible.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || saving || uploading !== null}
            className="flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#2a2a2a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saved ? <Check size={16} /> : <Save size={16} />}
            {saving ? "Saving?" : saved ? "Saved" : "Save changes"}
          </button>
        </div>

        {error && <div role="alert" className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-400">Loading images?</div>
        ) : (
          <div className="grid gap-5 xl:grid-cols-3">
            {slots.map((slot) => (
              <section key={slot.key} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="aspect-[4/3] bg-gray-100">
                  {images[slot.key] ? (
                    <img src={images[slot.key]!} alt={slot.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400"><ImagePlus size={32} /></div>
                  )}
                </div>
                <div className="p-5">
                  <h2 className="font-medium text-gray-900">{slot.title}</h2>
                  <p className="mt-1 min-h-10 text-sm text-gray-500">{slot.description}</p>
                  <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50">
                    <ImagePlus size={16} />
                    {uploading === slot.key ? "Uploading?" : "Choose image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                      className="sr-only"
                      disabled={uploading !== null}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        void handleUpload(slot.key, file);
                      }}
                    />
                  </label>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
