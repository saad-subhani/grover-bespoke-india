import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, PackageSearch } from "lucide-react";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import { usePageMeta } from "../../lib/usePageMeta";
import { getMyProfile, getMyOrders } from "../../services/api";
import type { MyOrder, ShopUser } from "../../services/api";

const statusPill: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

const statusLabel: Record<string, string> = {
  pending: "Order Placed",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

function formatMemberSince(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function OrderTracker({ status }: { status: string }) {
  if (status === "cancelled") {
    return (
      <div className="rounded-xl bg-red-50 p-4 text-center">
        <p className="text-sm font-medium text-red-600">This order was cancelled.</p>
        <p className="mt-1 text-xs text-red-400">Contact us if you have any questions about this order.</p>
      </div>
    );
  }

  const steps = ["pending", "in_progress", "completed"];
  const currentStep = Math.max(steps.indexOf(status), 0);

  return (
    <div className="flex items-start">
      {steps.map((s, i) => {
        const done = i <= currentStep;
        return (
          <div key={s} className={`flex ${i < steps.length - 1 ? "flex-1" : ""} items-start`}>
            <div className="flex flex-col items-center gap-2 px-1">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition ${
                done ? "bg-black text-white" : "border border-gray-200 bg-white text-gray-300"
              }`}>
                {done ? "\u2713" : i + 1}
              </div>
              <span className={`whitespace-nowrap text-[10px] uppercase tracking-wider ${done ? "text-black" : "text-gray-400"}`}>
                {statusLabel[s]}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`mx-2 mt-4 h-[2px] flex-1 rounded ${i < currentStep ? "bg-black" : "bg-gray-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Account() {
  usePageMeta("My Account | Grover Bespoke", "Your Grover Bespoke profile, orders and tracking.");
  const navigate = useNavigate();
  const [user, setUser] = useState<ShopUser & { created_at: string; total_orders: number; total_spent: number } | null>(null);
  const [orders, setOrders] = useState<MyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<MyOrder | null>(null);

  useEffect(() => {
    Promise.all([getMyProfile(), getMyOrders()])
      .then(([profile, myOrders]) => {
        setUser(profile);
        setOrders(myOrders);
      })
      .catch((err) => console.error("Account load failed:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleSignOut = () => {
    ["user_token", "user_name", "user_email"].forEach((k) => localStorage.removeItem(k));
    navigate("/");
  };

  return (
    <div className="app-shell">
      <section className="min-h-screen w-full bg-paper-warm pb-20">
        <Navbar variant="dark" />
        <div className="mx-auto w-full max-w-5xl px-6">
          <div className="mb-10 mt-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-kicker mb-2">Grover Bespoke</p>
              <h1 className="heading-h2">
                Hello{user?.name ? `, ${user.name}` : ""} <span className="italic">&#9996;</span>
              </h1>
            </div>
            <button onClick={handleSignOut} className="flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs uppercase tracking-widest text-gray-600 transition hover:border-black hover:text-black">
              <LogOut size={14} /> Sign Out
            </button>
          </div>

          {loading ? (
            <p className="py-24 text-center text-sm uppercase tracking-widest text-gray-400">Loading...</p>
          ) : !user ? (
            <p className="py-24 text-center text-sm text-gray-500">Could not load your account. Please sign in again.</p>
          ) : (
            <>
              {/* PROFILE + STATS */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm md:col-span-2">
                  <p className="mb-4 text-xs font-medium uppercase tracking-widest text-gray-400">Personal Details</p>
                  <dl className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                    <div><dt className="text-[11px] uppercase tracking-wider text-gray-400">Name</dt><dd className="text-sm text-gray-800">{user.name}</dd></div>
                    <div><dt className="text-[11px] uppercase tracking-wider text-gray-400">Email</dt><dd className="truncate text-sm text-gray-800">{user.email}</dd></div>
                    <div><dt className="text-[11px] uppercase tracking-wider text-gray-400">Phone</dt><dd className="text-sm text-gray-800">{user.phone || "—"}</dd></div>
                    <div><dt className="text-[11px] uppercase tracking-wider text-gray-400">Member since</dt><dd className="text-sm text-gray-800">{formatMemberSince(user.created_at)}</dd></div>
                  </dl>
                </div>
                <div className="grid grid-cols-2 gap-6 md:grid-cols-1 md:gap-6">
                  <div className="flex flex-col justify-center rounded-2xl border border-black/5 bg-white p-6 text-center shadow-sm">
                    <p className="text-3xl font-light">{user.total_orders}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-widest text-gray-400">Total Orders</p>
                  </div>
                  <div className="flex flex-col justify-center rounded-2xl border border-black/5 bg-white p-6 text-center shadow-sm">
                    <p className="text-3xl font-light">&#8377;{user.total_spent.toLocaleString()}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-widest text-gray-400">Lifetime Spend</p>
                  </div>
                </div>
              </div>

              {/* ORDER HISTORY */}
              <div className="mb-4 mt-12">
                <p className="section-kicker mb-2">Track &amp; History</p>
                <h2 className="heading-h3">Your Orders</h2>
              </div>

              {orders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-black/15 bg-white/60 py-16 text-center">
                  <PackageSearch className="mx-auto mb-3 h-8 w-8 text-gray-300" />
                  <p className="text-sm text-gray-500">No orders yet — they will appear here once you place one.</p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
                  {orders.map((order, idx) => (
                    <button
                      key={order.id}
                      onClick={() => setSelected(order)}
                      className={`flex w-full flex-wrap items-center gap-x-8 gap-y-2 px-6 py-5 text-left transition hover:bg-neutral-50 ${
                        idx > 0 ? "border-t border-gray-100" : ""
                      }`}
                    >
                      <span className="font-mono text-sm font-medium text-gray-900">{order.reference}</span>
                      <span className="text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span>
                      <span className="hidden flex-1 truncate text-sm text-gray-500 sm:block">
                        {order.items.map((i) => i.product_name).filter(Boolean).join(", ") || order.interested_in?.join(", ") || "Custom order"}
                      </span>
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusPill[order.status] || "bg-gray-100 text-gray-600"}`}>
                        {statusLabel[order.status] || order.status}
                      </span>
                      <span className="text-sm font-medium text-gray-900">&#8377;{(order.price ?? 0).toLocaleString()}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ORDER TRACKING MODAL */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative max-h-[85vh] w-full max-w-xl mx-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="heading-h3">Order {selected.reference}</h3>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusPill[selected.status] || "bg-gray-100 text-gray-600"}`}>
                {statusLabel[selected.status] || selected.status}
              </span>
            </div>

            <div className="mb-6 rounded-xl bg-neutral-50 p-5">
              <OrderTracker status={selected.status} />
            </div>

            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-gray-400">Placed on</p>
            <p className="mb-4 text-sm text-gray-700">{new Date(selected.created_at).toLocaleString()}</p>

            {selected.items.length > 0 && (
              <>
                <p className="mb-2 text-xs font-medium uppercase tracking-widest text-gray-400">Items</p>
                <div className="mb-4 space-y-1.5 rounded-xl bg-neutral-50 p-4">
                  {selected.items.map((item, i) => (
                    <div key={i} className="flex items-baseline justify-between gap-4 text-sm">
                      <span className="text-gray-800">
                        {[item.product_name, item.color_name, item.size_label].filter(Boolean).join(" - ") || `Item ${i + 1}`}
                        <span className="ml-1 text-gray-400">&times;{item.quantity}</span>
                      </span>
                      <span className="text-gray-600">&#8377;{item.line_total.toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-gray-200 pt-2 text-sm font-medium text-gray-900">
                    <span>Total</span>
                    <span>&#8377;{(selected.price ?? 0).toLocaleString()}</span>
                  </div>
                </div>
              </>
            )}

            <p className="mb-2 text-xs font-medium uppercase tracking-widest text-gray-400">Delivery address</p>
            <p className="mb-4 rounded-xl bg-neutral-50 p-4 text-sm text-gray-700">{selected.address}</p>

            {selected.message && (
              <>
                <p className="mb-2 text-xs font-medium uppercase tracking-widest text-gray-400">Your note</p>
                <p className="rounded-xl bg-neutral-50 p-4 text-sm italic text-gray-700">&quot;{selected.message}&quot;</p>
              </>
            )}

            <div className="mt-6 flex justify-end">
              <button onClick={() => setSelected(null)} className="rounded-lg bg-black px-5 py-2 text-sm font-medium text-white transition hover:bg-neutral-800">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
