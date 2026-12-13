import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Home,
  ShoppingBag,
  Calendar,
  Search,
  Bell,
  MessageSquare,
  ChevronDown,
  LogOut,
  Check,
  Package,
  CalendarCheck,
  FolderTree,
  Quote,
  Users,
  Newspaper,
  Clapperboard,
  Share2,
  Crown,
  Layers,
  Image,
  Images,
  Menu,
} from "lucide-react";

const sidebarItems = [
  { icon: Home, label: "Dashboard", path: "/dashboard" },
  { icon: ShoppingBag, label: "Orders", path: "/dashboard/orders" },
  { icon: Calendar, label: "Appointments", path: "/dashboard/appointments" },
  { icon: Package, label: "Products", path: "/dashboard/products" },
  { icon: FolderTree, label: "Categories", path: "/dashboard/categories" },
  { icon: Images, label: "Home Collections", path: "/dashboard/collections" },
  { icon: Quote, label: "Testimonials", path: "/dashboard/testimonials" },
  { icon: Users, label: "Users", path: "/dashboard/users" },
  { icon: Newspaper, label: "Blogs", path: "/dashboard/blogs" },
  { icon: Clapperboard, label: "Videos", path: "/dashboard/videos" },
  { icon: Layers, label: "Swatches", path: "/dashboard/swatches" },
  { icon: Image, label: "Booking Images", path: "/dashboard/booking-images" },
  { icon: Crown, label: "Founders", path: "/dashboard/founders" },
  { icon: Share2, label: "Social Links", path: "/dashboard/social-links" },
];

const notifications = [
  { id: 1, icon: Package, text: "New order ORD-1007 received from Emma Wilson", time: "2 min ago", read: false },
  { id: 2, icon: CalendarCheck, text: "Appointment APT-2008 confirmed with Thomas Mueller", time: "15 min ago", read: false },
  { id: 3, icon: Check, text: "Order ORD-1001 marked as Completed", time: "1 hour ago", read: true },
  { id: 4, icon: Package, text: "Order ORD-1006 updated to In Progress", time: "3 hours ago", read: true },
  { id: 5, icon: CalendarCheck, text: "Appointment APT-2006 cancelled by Emily Watson", time: "5 hours ago", read: true },
];

export default function DashboardLayout({
  children,
  activePage,
}: {
  children: React.ReactNode;
  activePage: string;
}) {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("dashboard_token");
    navigate("/dashboard/login");
  };

  return (
    <div className="flex min-h-screen bg-[#f8f8f8]" style={{ fontFamily: "var(--font-sans)" }}>
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close dashboard menu"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 z-50 flex h-screen w-[240px] flex-col bg-[#1a1a1a] transition-transform duration-300 md:w-[220px] ${mobileNavOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
        <div className="px-6 py-6">
          <h1 className="text-white text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
            Grover
          </h1>
          <p className="text-white/50 text-xs mt-0.5">Bespoke</p>
        </div>

        <nav className="flex-1 px-3 py-2">
          {sidebarItems.map((item) => (
            <button
              key={item.label}
              onClick={() => { setMobileNavOpen(false); navigate(item.path); }}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                activePage === item.label
                  ? "bg-white/10 text-white"
                  : "text-white/50 hover:bg-white/5 hover:text-white/80"
              }`}
            >
              <item.icon size={18} strokeWidth={1.5} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="mx-3 mb-4 rounded-xl bg-[#2a2a2a] p-4">
          <p className="text-[#c9a96e] text-xs font-medium tracking-wide uppercase mb-2">Premium Quality</p>
          <p className="text-white/70 text-xs leading-relaxed mb-3">Crafted with the finest fabrics and attention to detail.</p>
          <button className="text-[#c9a96e] text-xs font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View Collection <span>→</span>
          </button>
        </div>

        <button onClick={handleLogout} className="flex items-center gap-3 px-6 py-4 text-white/40 text-sm hover:text-white/70 transition">
          <LogOut size={16} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main ml-0 min-w-0 flex-1 md:ml-[220px]">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:px-8 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open dashboard menu"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(true)}
              className="rounded-md p-2 text-gray-600 hover:bg-gray-100 md:hidden"
            >
              <Menu size={20} />
            </button>
            <h2 className="truncate text-base font-medium text-gray-800 sm:text-lg">{activePage}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-3 md:gap-6">
            <div className="relative hidden lg:block">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="text" placeholder="Search anything..." className="w-[280px] rounded-lg border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-gray-400 focus:bg-white" />
            </div>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative text-gray-500 hover:text-gray-700"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#c9a96e] text-[9px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-full mt-2 w-[min(360px,calc(100vw-2rem))] rounded-xl border border-gray-200 bg-white shadow-lg">
                  <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                    <h3 className="text-sm font-medium text-gray-800">Notifications</h3>
                    <button className="text-xs text-[#c9a96e] hover:underline">Mark all read</button>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto">
                    {notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`flex gap-3 px-4 py-3 transition hover:bg-gray-50 ${
                          !notif.read ? "bg-[#faf8f5]" : ""
                        }`}
                      >
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          !notif.read ? "bg-[#c9a96e]/10 text-[#c9a96e]" : "bg-gray-100 text-gray-400"
                        }`}>
                          <notif.icon size={14} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={`text-xs leading-relaxed ${!notif.read ? "font-medium text-gray-800" : "text-gray-600"}`}>
                            {notif.text}
                          </p>
                          <p className="mt-0.5 text-[10px] text-gray-400">{notif.time}</p>
                        </div>
                        {!notif.read && (
                          <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#c9a96e]" />
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-gray-100 px-4 py-2.5 text-center">
                    <button className="text-xs text-gray-500 hover:text-gray-700">View all notifications</button>
                  </div>
                </div>
              )}
            </div>

            <button className="hidden items-center gap-2 text-gray-500 hover:text-gray-700 md:flex">
              <MessageSquare size={20} />
              <span className="text-sm">Messages</span>
            </button>

            <div className="flex items-center gap-3">
              <div className="h-9 w-9 overflow-hidden rounded-full bg-[#c9a96e] flex items-center justify-center text-white text-sm font-medium">
                AB
              </div>
              <div className="hidden items-center gap-1 sm:flex">
                <span className="text-sm font-medium text-gray-700">Aryan Bajaj</span>
                <ChevronDown size={14} className="text-gray-400" />
              </div>
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
