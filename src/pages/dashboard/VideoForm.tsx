import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Save, Film, Play, Link2, Image } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetVideo, adminCreateVideo, adminUpdateVideo } from "../../services/api";

export default function VideoForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const videoId = id ? Number(id) : null;

  const [title, setTitle] = useState("");
  const [videoType, setVideoType] = useState<string>("youtube");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) { setLoading(false); return; }
    adminGetVideo(videoId!)
      .then((video) => {
        setTitle(video.title);
        setVideoType(video.video_type);
        setVideoUrl(video.video_type === "self_hosted" ? "" : video.video_url);
        setCoverPreview(video.cover_image || "");
        setSortOrder(String(video.sort_order ?? ""));
        setIsActive(video.is_active !== false);
      })
      .catch((err) => console.error("Failed to load video:", err))
      .finally(() => setLoading(false));
  }, [isEdit, videoId]);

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

  const validate = () => {
    if (!title.trim()) { setError("Title is required"); return false; }
    if (videoType === "self_hosted") {
      if (!isEdit && !videoFile) { setError("Upload a video file for self-hosted videos"); return false; }
    } else if (!videoUrl.trim()) {
      setError(`A ${videoType === "youtube" ? "YouTube" : "external"} URL is required`);
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true); setError("");
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("video_type", videoType);
      fd.append("is_active", String(isActive));
      if (sortOrder !== "") fd.append("sort_order", sortOrder);
      if (videoType === "self_hosted") {
        if (videoFile) fd.append("video", videoFile);
      } else {
        fd.append("video_url", videoUrl.trim());
      }
      if (cover) fd.append("cover", cover);

      if (isEdit) {
        await adminUpdateVideo(videoId!, fd);
      } else {
        await adminCreateVideo(fd);
      }
      navigate("/dashboard/videos");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save video");
    } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <DashboardLayout activePage="Videos">
        <div className="p-8 flex items-center justify-center min-h-[40vh]">
          <p className="text-sm uppercase tracking-widest text-gray-400">Loading...</p>
        </div>
      </DashboardLayout>
    );
  }

  const typeOptions = [
    { value: "youtube", label: "YouTube", Icon: Play, hint: "Paste the YouTube embed URL (e.g. https://www.youtube.com/embed/...)" },
    { value: "external", label: "External Link", Icon: Link2, hint: "Paste any video URL (Vimeo, hosted file, etc.)" },
    { value: "self_hosted", label: "Self-hosted (upload file)", Icon: Film, hint: "Upload an MP4, WebM or MOV file to server" },
  ];

  return (
    <DashboardLayout activePage="Videos">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>
              {isEdit ? "Edit Video" : "Add Video"}
            </h1>
            <p className="mt-1 text-gray-500 text-sm">Videos appear on the Swatches page Fabric section.</p>
          </div>
          <a href="/dashboard/videos">
            <button className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition">Cancel</button>
          </a>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6 max-w-3xl">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Understanding Fabric Weaves"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Video Source</label>
            <div className="space-y-2">
              {typeOptions.map((opt) => {
                const Icon = opt.Icon;
                return (
                  <label key={opt.value} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${videoType === opt.value ? "border-[#1a1a1a] bg-gray-50" : "border-gray-200 hover:bg-gray-50"}`}>
                    <input type="radio" name="video_type" checked={videoType === opt.value} onChange={() => setVideoType(opt.value)} className="mt-1 accent-[#1a1a1a]" />
                    <div>
                      <p className="flex items-center gap-2 text-sm font-medium text-gray-800"><Icon size={16} /> {opt.label}</p>
                      <p className="mt-1 text-xs text-gray-400">{opt.hint}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {videoType === "self_hosted" ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Video File {!isEdit && "*"}</label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition">
                <Film size={16} />
                {videoFile ? videoFile.name : "Choose Video File"}
                <input type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime,video/x-m4v" onChange={(e) => handlePickFile(e, coverPreview, setVideoFile, () => {})} className="hidden" disabled={saving} />
              </label>
              <p className="mt-1 text-xs text-gray-400">MP4, WebM, MOV, M4V — up to 200MB. {isEdit ? "Leave empty to keep the current video." : ""}</p>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{videoType === "youtube" ? "YouTube Embed URL" : "Video URL"} *</label>
              <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder={videoType === "youtube" ? "https://www.youtube.com/embed/..." : "https://..."}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cover Image</label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition">
              <Image size={16} />
              Choose Cover
              <input type="file" accept="image/*" onChange={(e) => handlePickFile(e, coverPreview, setCover, setCoverPreview)} className="hidden" disabled={saving} />
            </label>
            <p className="mt-1 text-xs text-gray-400">{isEdit ? "Leave unchanged to keep the current cover." : "Used as the thumbnail on the page."}</p>
            {coverPreview && (
              <img src={coverPreview} alt="Cover preview" className="mt-2 h-32 w-24 rounded-lg object-cover border" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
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
                Show this video on the website
              </label>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <a href="/dashboard/videos">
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