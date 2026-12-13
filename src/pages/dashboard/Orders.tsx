import { useEffect, useState } from "react";
import { Search, ChevronDown, Eye, X } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetOrders, adminUpdateOrder } from "../../services/api";

interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  colorName: string | null;
  sizeLabel: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface Order {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  address: string;
  tailoringFor: string[];
  interestedIn: string[];
  colors: string[];
  patterns: string[];
  message: string;
  status: string;
  price: number | null;
  paymentStatus?: string;
  razorpayPaymentId?: string | null;
  source: string;
  items?: OrderItem[];
  createdAt: string;
}

const statusColors: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  in_progress: "bg-blue-100 text-blue-700",
  pending: "bg-yellow-100 text-yellow-700",
  delivered: "bg-purple-100 text-purple-700",
  cancelled: "bg-red-100 text-red-700",
};

const pillPalette = [
  "bg-purple-100 text-purple-700",
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700",
  "bg-teal-100 text-teal-700",
  "bg-indigo-100 text-indigo-700",
  "bg-cyan-100 text-cyan-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
];

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (statusFilter !== "All") params.status = statusFilter;
      const res = await adminGetOrders(params);
      setOrders(res.data as Order[]);
    } catch (err) {
      console.error("Failed to load orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleSearch = () => loadOrders();

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      await adminUpdateOrder(id, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: newStatus } : o)));
      if (selectedOrder?.id === id) setSelectedOrder({ ...selectedOrder, status: newStatus });
    } catch (err) {
      console.error("Failed to update order:", err);
    }
  };

  const handlePriceChange = async (id: number, price: number) => {
    try {
      await adminUpdateOrder(id, { price });
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, price } : o)));
      if (selectedOrder?.id === id) setSelectedOrder({ ...selectedOrder, price });
    } catch (err) {
      console.error("Failed to update price:", err);
    }
  };

  const filtered = orders.filter((o) => {
    const matchSearch = !search || 
      o.firstName.toLowerCase().includes(search.toLowerCase()) ||
      o.lastName.toLowerCase().includes(search.toLowerCase()) ||
      o.email.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  return (
    <DashboardLayout activePage="Orders">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Orders</h1>
          <p className="mt-1 text-gray-500 text-sm">Manage all customer orders from the Order Online form.</p>
        </div>

        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex-1 max-w-[320px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search by name, email or order ID..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearch()} className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400" />
          </div>
          <div className="relative">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-4 pr-9 text-sm outline-none transition focus:border-gray-400">
              <option>All</option>
              <option>pending</option>
              <option>in_progress</option>
              <option>completed</option>
              <option>cancelled</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs text-gray-400">
                <th className="px-5 py-3 font-medium">Order ID</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Contact</th>
                <th className="px-5 py-3 font-medium">Source</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="py-12 text-center text-sm text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={9} className="py-12 text-center text-sm text-gray-400">No orders found.</td></tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition">
                    <td className="px-5 py-3.5 font-medium text-gray-800">ORD-{order.id}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-800">{order.firstName} {order.lastName}</p>
                      <p className="text-xs text-gray-400">{order.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{order.contactNumber}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${order.source === "cart_checkout" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"}`}>
                        {order.source === "cart_checkout" ? "Cart" : "Form"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium border-0 ${statusColors[order.status] || "bg-gray-100 text-gray-600"}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-3.5 font-medium text-gray-800">
                      ₹{(order.price || 0).toLocaleString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => setSelectedOrder(order)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition">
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

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} />
          <div className="relative w-full max-w-2xl mx-4 bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-semibold text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Order Details</h2>
                <span className="text-xs text-gray-400 font-mono">ORD-{selectedOrder.id}</span>
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[selectedOrder.status] || "bg-gray-100 text-gray-600"}`}>
                  {selectedOrder.status}
                </span>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1 rounded-lg hover:bg-gray-100 transition">
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">Customer</p>
                <p className="text-sm font-semibold text-gray-900">{selectedOrder.firstName} {selectedOrder.lastName}</p>
                <div className="mt-1 flex items-center gap-4 text-sm text-gray-500">
                  <span>{selectedOrder.email}</span>
                  <span className="text-gray-300">|</span>
                  <span>{selectedOrder.contactNumber}</span>
                </div>
              </div>

              {selectedOrder.source === "cart_checkout" && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Payment</p>
                  <p className="text-sm font-medium text-gray-800">
                    {selectedOrder.paymentStatus?.replaceAll("_", " ") || "not recorded"}
                  </p>
                  {selectedOrder.razorpayPaymentId && (
                    <p className="mt-1 text-xs text-gray-500">Payment ID: {selectedOrder.razorpayPaymentId}</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Source</p>
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${selectedOrder.source === "cart_checkout" ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-600"}`}>
                    {selectedOrder.source === "cart_checkout" ? "Cart Checkout" : "Custom Form"}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Colors / Patterns</p>
                  <p className="text-sm text-gray-600">{selectedOrder.colors?.join(", ")} / {selectedOrder.patterns?.join(", ")}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Address</p>
                <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-4">{selectedOrder.address}</p>
              </div>

              {selectedOrder.source !== "cart_checkout" && selectedOrder.interestedIn && selectedOrder.interestedIn.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Interested In</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedOrder.interestedIn.map((item, i) => (
                      <span key={i} className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${pillPalette[i % pillPalette.length]}`}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedOrder.items && selectedOrder.items.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Items</p>
                  <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <div>
                          <span className="font-medium text-gray-900">{item.productName}</span>
                          {(item.colorName || item.sizeLabel) && (
                            <span className="text-gray-500 ml-2">
                              ({[item.colorName, item.sizeLabel].filter(Boolean).join(", ")})
                            </span>
                          )}
                        </div>
                        <div className="text-gray-600">
                          {item.quantity} x {item.unitPrice.toFixed(2)} = {(item.lineTotal).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedOrder.message && (
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Message</p>
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-4 italic">"{selectedOrder.message}"</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-400">Status:</label>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                    className="text-sm border border-gray-200 rounded-lg px-2 py-1"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-400">Price: ₹</label>
                  <input
                    type="number"
                    value={selectedOrder.price || 0}
                    onChange={(e) => handlePriceChange(selectedOrder.id, Number(e.target.value))}
                    className="w-24 text-sm border border-gray-200 rounded-lg px-2 py-1 text-right"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button onClick={() => setSelectedOrder(null)} className="px-5 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
