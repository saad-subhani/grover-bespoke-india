import { useEffect, useState } from "react";
import { Search, ChevronDown, Eye, X } from "lucide-react";
import DashboardLayout from "./DashboardLayout";
import { adminGetEnquiries, adminUpdateEnquiryStatus } from "../../services/api";

interface Appointment {
  id: number;
  name: string;
  email: string;
  contactNumber: string;
  budget: string;
  appointmentMode: string;
  service: string;
  preferredDate: string | null;
  preferredTime: string | null;
  message: string;
  status: string;
  acceptedTerms: boolean;
  createdAt: string;
}

const statusColors: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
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

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (statusFilter !== "All") params.status = statusFilter;
      const res = await adminGetEnquiries(params);
      setAppointments(res.data as Appointment[]);
    } catch (err) {
      console.error("Failed to load appointments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, [statusFilter]);

  const handleSearch = () => loadAppointments();

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      await adminUpdateEnquiryStatus(id, newStatus);
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a)));
      if (selectedApt?.id === id) setSelectedApt({ ...selectedApt, status: newStatus });
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const filtered = appointments.filter((a) => {
    const matchSearch = !search ||
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  return (
    <DashboardLayout activePage="Appointments">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-light text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Appointments</h1>
          <p className="mt-1 text-gray-500 text-sm">Manage all appointments from the Enquire Now form.</p>
        </div>

        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex-1 max-w-[320px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search by name, email or ID..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSearch()} className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400" />
          </div>
          <div className="relative">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-4 pr-9 text-sm outline-none transition focus:border-gray-400">
              <option>All</option>
              <option>scheduled</option>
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
                <th className="px-5 py-3 font-medium">ID</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Contact</th>
                <th className="px-5 py-3 font-medium">Service</th>
                <th className="px-5 py-3 font-medium">Mode</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Time</th>
                <th className="px-5 py-3 font-medium">Budget</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={10} className="py-12 text-center text-sm text-gray-400">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={10} className="py-12 text-center text-sm text-gray-400">No appointments found.</td></tr>
              ) : (
                filtered.map((apt) => (
                  <tr key={apt.id} className="border-b border-gray-50 text-sm hover:bg-gray-50 transition">
                    <td className="px-5 py-3.5 font-medium text-gray-800">APT-{apt.id}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-800">{apt.name}</p>
                      <p className="text-xs text-gray-400">{apt.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{apt.contactNumber}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${pillPalette[0]}`}>
                        {apt.service}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${apt.appointmentMode === "walk-in" ? "bg-orange-100 text-orange-700" : "bg-teal-100 text-teal-700"}`}>
                        {apt.appointmentMode}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{apt.preferredDate || "—"}</td>
                    <td className="px-5 py-3.5 text-gray-600">{apt.preferredTime || "—"}</td>
                    <td className="px-5 py-3.5 font-medium text-gray-800">{apt.budget}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={apt.status}
                        onChange={(e) => handleStatusChange(apt.id, e.target.value)}
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium border-0 ${statusColors[apt.status] || "bg-gray-100 text-gray-600"}`}
                      >
                        <option value="scheduled">Scheduled</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <button onClick={() => setSelectedApt(apt)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition">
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

      {selectedApt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedApt(null)} />
          <div className="relative w-full max-w-2xl mx-4 bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-semibold text-gray-900" style={{ fontFamily: "var(--font-display)" }}>Appointment Details</h2>
                <span className="text-xs text-gray-400 font-mono">APT-{selectedApt.id}</span>
                <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[selectedApt.status] || "bg-gray-100 text-gray-600"}`}>
                  {selectedApt.status}
                </span>
              </div>
              <button onClick={() => setSelectedApt(null)} className="p-1 rounded-lg hover:bg-gray-100 transition">
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">Customer</p>
                <p className="text-sm font-semibold text-gray-900">{selectedApt.name}</p>
                <div className="mt-1 flex items-center gap-4 text-sm text-gray-500">
                  <span>{selectedApt.email}</span>
                  <span className="text-gray-300">|</span>
                  <span>{selectedApt.contactNumber}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Service</p>
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${pillPalette[1]}`}>
                    {selectedApt.service}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Appointment Mode</p>
                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${selectedApt.appointmentMode === "walk-in" ? "bg-orange-100 text-orange-700" : "bg-teal-100 text-teal-700"}`}>
                    {selectedApt.appointmentMode}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Date</p>
                  <p className="text-sm font-semibold text-gray-900">{selectedApt.preferredDate || "—"}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Time</p>
                  <p className="text-sm font-semibold text-gray-900">{selectedApt.preferredTime || "—"}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Budget</p>
                  <p className="text-sm font-semibold text-gray-900">{selectedApt.budget}</p>
                </div>
              </div>

              {selectedApt.message && (
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Message</p>
                  <p className="text-sm text-gray-700 bg-gray-50 rounded-xl p-4 italic">"{selectedApt.message}"</p>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-400">Status:</label>
                  <select
                    value={selectedApt.status}
                    onChange={(e) => handleStatusChange(selectedApt.id, e.target.value)}
                    className="text-sm border border-gray-200 rounded-lg px-2 py-1"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Accepted Terms</p>
                  <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-medium ${selectedApt.acceptedTerms ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                    {selectedApt.acceptedTerms ? "Yes" : "No"}
                  </span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button onClick={() => setSelectedApt(null)} className="px-5 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}