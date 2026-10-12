import { useEffect, useState } from "react";
import { Search, Plus, Edit, Eye, Trash2 } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetBlogs, adminDeleteBlog } from "../../services/api";
import type { AdminBlog } from "../../services/api";

const statusColors: Record<string, string> = {
  published: "bg-green-100 text-green-700",
  draft: "bg-gray-100 text-gray-600",
};

export default function Blogs() {
  const [blogs, setBlogs] = useState<AdminBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleting, setDeleting] = useState<number | null>(null);

  const loadBlogs = async () => {
    setLoading(true);
    try {
      const res = await adminGetBlogs({ page, limit: 20, search, status: statusFilter === "All" ? undefined : statusFilter });
      setBlogs(res.data as AdminBlog[]);
      setTotalPages(res.meta.total_pages);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadBlogs(); }, [page, search, statusFilter]);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this blog post? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await adminDeleteBlog(id);
      loadBlogs();
    } catch (err) { console.error(err); }
    finally { setDeleting(null); }
  };

  const filtered = blogs.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout activePage="Blogs">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Blog Posts</h1>
            <p className="mt-1 text-gray-500 text-sm">Manage blog articles, featured images, and publication status.</p>
          </div>
          <a href="/dashboard/blogs/new">
            <button className="flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2a2a2a] transition">
              <Plus size={16} /> Add Blog Post
            </button>
          </a>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 max-w-[320px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search by title or slug..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400" />
          </div>
          <div className="relative">
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-4 pr-9 text-sm outline-none transition focus:border-gray-400">
              <option value="All">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-400">
                <th className="px-5 py-3 font-medium">Image</th>
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Slug</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Published</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-12 text-center text-sm text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="py-12 text-center text-sm text-gray-400">No blog posts found.</td></tr>
              ) : (
                filtered.map((blog) => (
                  <tr key={blog.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition">
                    <td className="px-5 py-3">
                      <div className="h-14 w-20 overflow-hidden rounded bg-gray-100">
                        <img src={blog.image_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                      </div>
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-800 max-w-[300px] truncate">{blog.title}</td>
                    <td className="px-5 py-3 text-gray-500 font-mono text-xs max-w-[180px] truncate">{blog.slug}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[blog.status] || "bg-gray-100 text-gray-600"}`}>
                        {blog.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{blog.published_date ? new Date(blog.published_date).toLocaleDateString() : "—"}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <a href={`/dashboard/blogs/${blog.id}/edit`} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition">
                          <Edit size={14} /> Edit
                        </a>
                        <a href={`/blog-detail/${blog.slug}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-[#c9a96e] hover:text-[#b8965e] transition">
                          <Eye size={14} /> View
                        </a>
                        <button onClick={() => handleDelete(blog.id)} disabled={deleting === blog.id} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition disabled:opacity-50">
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-50">Prev</button>
            <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-50">Next</button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}