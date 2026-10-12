import { useEffect, useState } from "react";
import { Plus, Edit, Trash2, Layers, ImageOff } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetFabricCategories, adminDeleteFabricCategory } from "../../services/api";
import type { FabricCategory } from "../../services/api";

export default function Swatches() {
  const [items, setItems] = useState<FabricCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminGetFabricCategories();
      setItems(data as FabricCategory[]);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this fabric category? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await adminDeleteFabricCategory(id);
      load();
    } catch (err) { console.error(err); }
    finally { setDeleting(null); }
  };

  return (
    <DashboardLayout activePage="Swatches">
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Swatches</h1>
            <p className="mt-1 text-gray-500 text-sm">Fabric categories shown in the "Fabric Categories for Every Occasion" section of the Sample Swatches page.</p>
          </div>
          <a href="/dashboard/swatches/new">
            <button className="flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2a2a2a] transition">
              <Plus size={16} /> Add Swatch
            </button>
          </a>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-400">
                <th className="px-5 py-3 font-medium">Image</th>
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Description</th>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-12 text-center text-sm text-gray-400">Loading...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={6} className="py-12 text-center text-sm text-gray-400">No swatches yet.</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition">
                    <td className="px-5 py-3">
                      <div className="h-14 w-11 overflow-hidden rounded bg-gray-100">
                        {item.image_url ? (
                          <img src={item.image_url} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-gray-300"><ImageOff size={16} /></div>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 font-medium text-gray-800">{item.title}</td>
                    <td className="px-5 py-3 text-gray-500 max-w-[300px] truncate">{item.description}</td>
                    <td className="px-5 py-3 text-gray-500">{item.sort_order ?? 0}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium ${item.is_active === false ? "bg-gray-100 text-gray-600" : "bg-green-100 text-green-700"}`}>
                        <span className={`inline-block h-1.5 w-1.5 rounded-full ${item.is_active === false ? "bg-gray-400" : "bg-green-500"}`} />
                        {item.is_active === false ? "Hidden" : "Live"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <a href={`/dashboard/swatches/${item.id}/edit`} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition">
                          <Edit size={14} /> Edit
                        </a>
                        <button onClick={() => handleDelete(item.id)} disabled={deleting === item.id} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition disabled:opacity-50">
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
