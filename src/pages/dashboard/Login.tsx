import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { adminLogin } from "../../services/api";

export default function DashboardLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await adminLogin(email, password);
      localStorage.setItem("dashboard_token", data.token);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen" style={{ fontFamily: "var(--font-sans)" }}>
      {/* Left Panel - Branding */}
      <div className="hidden w-[480px] bg-[#1a1a1a] lg:flex lg:flex-col lg:justify-between p-10">
        <div>
          <h1
            className="text-white text-3xl tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Grover
          </h1>
          <p className="text-white/60 text-sm mt-1">Bespoke</p>
        </div>

        <div className="mb-20">
          <p className="text-white/50 text-sm tracking-widest uppercase mb-4">
            Premium Quality
          </p>
          <h2
            className="text-white text-3xl leading-snug"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Crafted with the finest fabrics and attention to detail.
          </h2>
          <button className="mt-6 text-[#c9a96e] text-sm font-medium flex items-center gap-2 hover:gap-3 transition-all">
            View Collection <span>→</span>
          </button>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex flex-1 flex-col items-center justify-center bg-[#f5f5f5] px-6">
        <div className="w-full max-w-[400px]">
          <h2
            className="text-3xl font-light text-gray-900 mb-2"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Welcome back
          </h2>
          <p className="text-gray-500 text-sm mb-8">
            Sign in to access your dashboard
          </p>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                placeholder="admin@grover.com"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 pr-12 text-sm outline-none transition focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-300"
                />
                Remember me
              </label>
              <button type="button" className="text-sm text-gray-500 hover:text-gray-700">
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1a1a1a] py-3 text-sm font-medium text-white transition hover:bg-[#2a2a2a] disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}