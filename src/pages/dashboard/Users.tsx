import { useEffect, useState } from "react";
import { Search, Eye, X } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetUsers, adminGetUser } from "../../services/api";
import type { AdminUserRow } from "../../services/api";

const statusColors: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  in_progress: "bg-blue-100 text-blue-700",
  pending: "bg-yellow-100 text-yellow-700",
  cancelled: "bg-red-100 text-red-700",
};

interface UserDetail extends AdminUserRow {
  orders: Array<{
    id: number;
    reference: string;
    status: string;
    source: string;
    price: number | null;
    items_count: number;
    created_at: string;
  }>;
}

export default function Users() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [meta, setMeta] = useState({ total_users: 0, total_orders: 0, registered_orders: 0, guest_orders: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<UserDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    adminGetUsers()
      .then((res) => {
        setUsers(res.data as AdminUserRow[]);
        setMeta(res.meta as typeof meta);
      })
      .catch((err) => console.error("Failed to load users:", err))
      .finally(() => setLoading(false));
  }, []);

  const openDetail = async (u: AdminUserRow) => {
    setDetailLoading(true);
    try {
      setSelected(await adminGetUser(u.id) as UserDetail);
    } catch (err) {
      console.error(err);
    } finally {
      setDetailLoading(false);
    }
  };

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.phone || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout activePage="Users">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Users</h1>
          <p className="mt-1 text-gray-500 text-sm">Registered customers, their details and how much they have ordered.</p>
        </div>

        {/* Summary cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Registered Customers" value={meta.total_users} />
          <StatCard label="Total Orders" value={meta.total_orders} />
          <StatCard label="Orders From Accounts" value={meta.registered_orders} />
          <StatCard label="Guest Orders" value={meta.guest_orders} />
        </div>

        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex-1 max-w-[320px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search by name, email or phone..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400" />
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-400">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Phone</th>
                <th className="px-5 py-3 font-medium">Signed Up</th>
                <th className="px-5 py-3 font-medium">Orders</th>
                <th className="px-5 py-3 font-medium">Total Spent</th>
                <th className="px-5 py-3 font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="py-12 text-center text-sm text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="py-12 text-center text-sm text-gray-400">No customers yet.</td></tr>
              ) : (
                filtered.map((user) => (
                  <tr key={user.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c9a96e]/15 text-xs font-semibold text-[#8d7344]">
                          {user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-800">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{user.phone || "—"}</td>
                    <td className="px-5 py-3.5 text-gray-500">{new Date(user.created_at).toLocaleDateString()}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-block rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">{user.total_orders}</span>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-gray-800">&#8377;{user.total_spent.toLocaleString()}</td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => openDetail(user)} disabled={detailLoading} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition disabled:opacity-50">
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative w-full max-w-2xl mx-4 bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Customer Details</h2>
              <button onClick={() => setSelected(null)} className="p-1 rounded-lg hover:bg-gray-100 transition"><X size={18} className="text-gray-400" /></button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="bg-gray-50 rounded-xl p-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                <Info label="Name" value={selected.name} />
                <Info label="Email" value={selected.email} />
                <Info label="Phone" value={selected.phone || "—"} />
                <Info label="Signed Up" value={new Date(selected.created_at).toLocaleDateString()} />
                <Info label="Total Orders" value={String(selected.total_orders)} />
                <Info label="Lifetime Spend" value={`\u20B9${Number(selected.total_spent || 0).toLocaleString()}`} />
              </div>

              <div>
                <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-400">Order History ({selected.orders.length})</p>
                {selected.orders.length === 0 ? (
                  <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-400">This customer has not placed any orders yet.</p>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-gray-200">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-400">
                          <th className="px-4 py-2.5 font-medium">Order</th>
                          <th className="px-4 py-2.5 font-medium">Date</th>
                          <th className="px-4 py-2.5 font-medium">Source</th>
                          <th className="px-4 py-2.5 font-medium">Items</th>
                          <th className="px-4 py-2.5 font-medium">Status</th>
                          <th className="px-4 py-2.5 font-medium text-right">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selected.orders.map((o) => (
                          <tr key={o.id} className="border-b border-gray-50 last:border-0">
                            <td className="px-4 py-2.5 font-mono text-xs font-medium text-gray-800">{o.reference}</td>
                            <td className="px-4 py-2.5 text-gray-500">{new Date(o.created_at).toLocaleDateString()}</td>
                            <td className="px-4 py-2.5 text-gray-500">{o.source === "cart_checkout" ? "Cart" : "Form"}</td>
                            <td className="px-4 py-2.5 text-gray-500">{o.items_count}</td>
                            <td className="px-4 py-2.5">
                              <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[o.status] || "bg-gray-100 text-gray-600"}`}>{o.status}</span>
                            </td>
                            <td className="px-4 py-2.5 text-right font-medium text-gray-800">&#8377;{(o.price ?? 0).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button onClick={() => setSelected(null)} className="px-5 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition">Close</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <p className="text-2xl font-light text-gray-900">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-wider text-gray-400">{label}</p>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] uppercase tracking-wider text-gray-400">{label}</p>
      <p className="truncate text-sm font-medium text-gray-800">{value}</p>
    </div>
  );
}
