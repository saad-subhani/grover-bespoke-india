import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { TrendingUp, ArrowUpRight, Calendar } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetStats } from "../../services/api";

interface Stats {
  total_products: number;
  active_products: number;
  inactive_products: number;
  low_stock_products: number;
  total_enquiries: number;
  pending_enquiries: number;
  total_orders: number;
  pending_orders: number;
  recent_orders: any[];
  recent_enquiries: any[];
}

const statusColors: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  in_progress: "bg-blue-100 text-blue-700",
  pending: "bg-yellow-100 text-yellow-700",
  delivered: "bg-purple-100 text-purple-700",
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminGetStats()
      .then((data) => setStats(data as unknown as Stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout activePage="Dashboard">
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-black" />
        </div>
      </DashboardLayout>
    );
  }

  const totalRevenue = stats?.recent_orders?.reduce((sum: number, o: any) => sum + (Number(o.price) || 0), 0) || 0;
  const completedOrders = stats?.recent_orders?.filter((o: any) => o.status === "completed").length || 0;
  const completedApts = stats?.recent_enquiries?.filter((a: any) => a.status === "completed").length || 0;

  return (
    <DashboardLayout activePage="Dashboard">
      <div className="p-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>
              Dashboard
            </h1>
            <p className="mt-1 text-gray-500 text-sm">
              Here's what's happening with your business today.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Calendar size={14} />
            {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid grid-cols-4 gap-5">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-gray-500">Revenue</span>
              <TrendingUp size={18} className="text-gray-400" />
            </div>
            <div className="text-2xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>
              ₹{totalRevenue.toLocaleString()}
            </div>
            <div className="mt-2 flex items-center gap-1 text-xs text-green-600">
              <ArrowUpRight size={12} />
              {completedOrders} orders completed
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-gray-500">Orders</span>
              <svg className="h-[18px] w-[18px] text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
            </div>
            <div className="text-2xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>
              {stats?.total_orders || 0}
            </div>
            <p className="mt-2 text-xs text-gray-400">{stats?.pending_orders || 0} pending</p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-gray-500">Appointments</span>
              <svg className="h-[18px] w-[18px] text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
            </div>
            <div className="text-2xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>
              {stats?.total_enquiries || 0}
            </div>
            <p className="mt-2 text-xs text-gray-400">{stats?.pending_enquiries || 0} scheduled</p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-gray-500">Products</span>
              <TrendingUp size={18} className="text-gray-400" />
            </div>
            <div className="text-2xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>
              {stats?.total_products || 0}
            </div>
            <p className="mt-2 text-xs text-gray-400">{stats?.active_products || 0} active</p>
          </div>
        </div>

        {/* Middle Row */}
        <div className="grid grid-cols-3 gap-5">
          {/* Recent Orders */}
          <div className="col-span-2 rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-medium text-gray-800">Recent Orders</h3>
              <button onClick={() => navigate("/dashboard/orders")} className="text-sm text-gray-500 hover:text-gray-700">View all</button>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-400">
                  <th className="pb-3 font-medium">Order ID</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Interested In</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Price</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recent_orders?.map((order: any) => (
                  <tr key={order.id} className="border-b border-gray-50 text-sm">
                    <td className="py-3 font-medium text-gray-800">ORD-{order.id}</td>
                    <td className="py-3 text-gray-600">{order.firstName} {order.lastName}</td>
                    <td className="py-3 text-gray-600">{Array.isArray(order.interestedIn) ? order.interestedIn.join(", ") : ""}</td>
                    <td className="py-3">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[order.status] || "bg-gray-100 text-gray-600"}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-gray-800">₹{(Number(order.price) || 0).toLocaleString()}</td>
                  </tr>
                ))}
                {(!stats?.recent_orders || stats.recent_orders.length === 0) && (
                  <tr><td colSpan={5} className="py-8 text-center text-sm text-gray-400">No recent orders</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Upcoming Appointments */}
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-medium text-gray-800">Recent Enquiries</h3>
              <button onClick={() => navigate("/dashboard/appointments")} className="text-sm text-gray-500 hover:text-gray-700">View all</button>
            </div>
            <div className="space-y-4">
              {stats?.recent_enquiries?.map((apt: any) => (
                <div key={apt.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="h-2.5 w-2.5 rounded-full bg-[#c9a96e]" />
                    <div className="mt-1 h-full w-px bg-gray-200" />
                  </div>
                  <div className="pb-2">
                    <p className="text-xs text-gray-400">{apt.preferredDate || "—"}</p>
                    <p className="text-sm text-gray-800">
                      <span className="font-medium">{apt.preferredTime || "—"}</span> — {apt.service}
                    </p>
                    <p className="text-xs text-gray-500">{apt.name}</p>
                  </div>
                </div>
              ))}
              {(!stats?.recent_enquiries || stats.recent_enquiries.length === 0) && (
                <p className="text-sm text-gray-400 text-center py-4">No recent enquiries</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}