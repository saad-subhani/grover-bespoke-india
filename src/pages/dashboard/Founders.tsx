import { useEffect, useState } from "react";
import { Plus, Edit, Trash2, Crown } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetFounders, adminDeleteFounder } from "../../services/api";
import type { Founder } from "../../services/api";

export default function Founders() {
  const [founders, setFounders] = useState<Founder[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);

  const loadFounders = async () => {
    setLoading(true);
    try {
      const data = await adminGetFounders();
      setFounders(data as Founder[]);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { loadFounders(); }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this founder entry? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await adminDeleteFounder(id);
      loadFounders();
    } catch (err) { console.error(err); }
    finally { setDeleting(null); }
  };

  return (
    <DashboardLayout activePage="Founders">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Founders</h1>
            <p className="mt-1 text-gray-500 text-sm">Messages shown in the founder slider on the About page.</p>
          </div>
          <a href="/dashboard/founders/new">
            <button className="flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2a2a2a] transition">
              <Plus size={16} /> Add Founder
            </button>
          </a>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-400">
                <th className="px-5 py-3 font-medium">Photo</th>
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center text-sm text-gray-400">Loading...</td></tr>
              ) : founders.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-sm text-gray-400">No founders yet.</td></tr>
              ) : (
                founders.map((founder) => (
                  <tr key={founder.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition">
                    <td className="px-5 py-3">
                      <div className="h-14 w-14 overflow-hidden rounded-full bg-gray-100">
                        {founder.image_url ? (
                          <img src={founder.image_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-gray-300"><Crown size={18} /></div>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-800">{founder.title}</td>
                    <td className="px-5 py-3 text-gray-600">{founder.name}</td>
                    <td className="px-5 py-3 text-gray-500 max-w-[220px] truncate">{founder.role}</td>
                    <td className="px-5 py-3 text-gray-500">{founder.sort_order}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${founder.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                        {founder.is_active ? "Live" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <a href={`/dashboard/founders/${founder.id}/edit`} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition">
                          <Edit size={14} /> Edit
                        </a>
                        <button onClick={() => handleDelete(founder.id)} disabled={deleting === founder.id} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition disabled:opacity-50">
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
      </div>
    </DashboardLayout>
  );
}
