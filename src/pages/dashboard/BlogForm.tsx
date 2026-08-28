import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Upload, Save } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetBlog, adminCreateBlog, adminUpdateBlog } from "../../services/api";
import RichTextEditor from "../../components/RichTextEditor";

export default function BlogForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const blogId = id ? Number(id) : null;

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("published");
  const [publishedDate, setPublishedDate] = useState(new Date().toISOString().split("T")[0]);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [existingImage, setExistingImage] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) { setLoading(false); return; }
    adminGetBlog(blogId!)
      .then((blog) => {
        setTitle(blog.title);
        setSlug(blog.slug);
        setExcerpt(blog.excerpt);
        setContent(blog.content);
        setStatus(blog.status);
        setPublishedDate(blog.published_date ? blog.published_date.split("T")[0] : new Date().toISOString().split("T")[0]);
        setExistingImage(blog.image_url);
        setPreview(blog.image_url);
        setMetaTitle(blog.meta_title ?? "");
        setMetaDescription(blog.meta_description ?? "");
      })
      .catch((err) => console.error("Failed to load blog:", err))
      .finally(() => setLoading(false));
  }, [isEdit, blogId]);

  const handlePickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setImage(file);
    setPreview(URL.createObjectURL(file));
    e.target.value = "";
  };

  const generateSlug = (str: string) => str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  const handleTitleBlur = () => {
    if (!slug || slug === generateSlug(title)) {
      setSlug(generateSlug(title));
    }
  };

  const validate = () => {
    if (!title.trim()) { setError("Title is required"); return false; }
    if (!excerpt.trim()) { setError("Excerpt is required"); return false; }
    if (!content.trim() || content.replace(/<[^>]*>/g, "").trim().length < 20) { setError("Content is required (minimum 20 characters)"); return false; }
    if (!isEdit && !image) { setError("Featured image is required"); return false; }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true); setError("");
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("excerpt", excerpt.trim());
      fd.append("content", content.trim());
      fd.append("slug", slug.trim() || generateSlug(title));
      fd.append("status", status);
      fd.append("published_date", publishedDate);
      fd.append("meta_title", metaTitle.trim() || "");
      fd.append("meta_description", metaDescription.trim() || "");
      if (image) fd.append("image", image);

      if (isEdit) {
        await adminUpdateBlog(blogId!, fd);
      } else {
        await adminCreateBlog(fd);
      }
      navigate("/dashboard/blogs");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save blog post");
    } finally { setSaving(false); }
  };

  if (loading) {
    return (
      <DashboardLayout activePage="Blogs">
        <div className="p-8 flex items-center justify-center min-h-[40vh]">
          <p className="text-sm uppercase tracking-widest text-gray-400">Loading...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout activePage="Blogs">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>
              {isEdit ? "Edit Blog Post" : "New Blog Post"}
            </h1>
            <p className="mt-1 text-gray-500 text-sm">{isEdit ? "Update this article" : "Write a new article for the Grover blog."}</p>
          </div>
          <a href="/dashboard/blogs">
            <button className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition">Cancel</button>
          </a>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-6 max-w-3xl">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} onBlur={handleTitleBlur}
              placeholder="Enter blog post title"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Slug (URL)</label>
            <input value={slug} onChange={(e) => setSlug(e.target.value)}
              placeholder="auto-generated from title"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400 font-mono" />
            <p className="mt-1 text-xs text-gray-400">Leave blank to auto-generate. Must be unique.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt *</label>
            <textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={3}
              placeholder="Short summary for cards and detail page subtitle"
              className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Meta Title (SEO)</label>
            <input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} maxLength={250}
              placeholder="Title shown in search results / browser tab"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
            <p className="mt-1 text-xs text-gray-400">{metaTitle.length}/250 — defaults to the post title.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Meta Description (SEO)</label>
            <textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} maxLength={500} rows={2}
              placeholder="Short description shown under the title in search results"
              className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
            <p className="mt-1 text-xs text-gray-400">{metaDescription.length}/500 — defaults to the excerpt.</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Published Date</label>
              <input type="date" value={publishedDate} onChange={(e) => setPublishedDate(e.target.value)} className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-gray-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{isEdit && existingImage ? "Replace Image" : "Featured Image"} *</label>
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 transition">
                <Upload size={16} />
                Choose File
                <input type="file" accept="image/*" onChange={handlePickFile} className="hidden" disabled={saving} />
              </label>
              <p className="mt-1 text-xs text-gray-400">{isEdit ? "Leave unchanged to keep current image." : "Required. Square/landscape images work best."}</p>
            </div>
          </div>

          {preview && (
            <div>
              <img src={preview} alt="Preview" className="mt-2 h-32 w-48 rounded-lg object-cover border" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
            <RichTextEditor value={content} onChange={setContent} />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <a href="/dashboard/blogs">
              <button type="button" className="px-5 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition">Cancel</button>
            </a>
            <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#1a1a1a] rounded-lg hover:bg-[#2a2a2a] disabled:opacity-50">
              <Save size={16} /> {saving ? "Saving..." : (isEdit ? "Update" : "Publish")}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}