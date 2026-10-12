import { useEffect, useState } from "react";
import { Plus, Edit, Trash2, Video as VideoIcon, Film, Clapperboard, Link2 } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetVideos, adminDeleteVideo } from "../../services/api";
import type { Video } from "../../services/api";

const typeMeta: Record<string, { label: string; Icon: React.ComponentType<{ size?: number; className?: string }> }> = {
  youtube: { label: "YouTube", Icon: Clapperboard },
  external: { label: "External Link", Icon: Link2 },
  self_hosted: { label: "Self-hosted", Icon: Film },
};

export default function Videos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const data = await adminGetVideos();
      setVideos(data as Video[]);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadVideos(); }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this video? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await adminDeleteVideo(id);
      loadVideos();
    } catch (err) { console.error(err); }
    finally { setDeleting(null); }
  };

  return (
    <DashboardLayout activePage="Videos">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Videos</h1>
            <p className="mt-1 text-gray-500 text-sm">Videos shown on the Fabric section of the Swatches page.</p>
          </div>
          <a href="/dashboard/videos/new">
            <button className="flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2a2a2a] transition">
              <Plus size={16} /> Add Video
            </button>
          </a>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-400">
                <th className="px-5 py-3 font-medium">Cover</th>
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Source</th>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-sm text-gray-400">Loading...</td></tr>
              ) : videos.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-sm text-gray-400">No videos yet.</td></tr>
              ) : (
                videos.map((video) => {
                  const meta = typeMeta[video.video_type] || { label: video.video_type, Icon: VideoIcon };
                  const Icon = meta.Icon;
                  return (
                    <tr key={video.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition">
                      <td className="px-5 py-3">
                        <div className="h-14 w-20 overflow-hidden rounded bg-gray-100">
                          {video.cover_image ? (
                            <img src={video.cover_image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-gray-300"><VideoIcon size={18} /></div>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3 font-medium text-gray-800 max-w-[280px] truncate">{video.title}</td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1 text-xs text-gray-600"><Icon size={13} /> {meta.label}</span>
                      </td>
                      <td className="px-5 py-3 text-gray-500 font-mono text-xs max-w-[220px] truncate">{video.video_url}</td>
                      <td className="px-5 py-3 text-gray-500">{video.sort_order}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${video.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                          {video.is_active ? "Live" : "Hidden"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <a href={`/dashboard/videos/${video.id}/edit`} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition">
                            <Edit size={14} /> Edit
                          </a>
                          <button onClick={() => handleDelete(video.id)} disabled={deleting === video.id} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition disabled:opacity-50">
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}