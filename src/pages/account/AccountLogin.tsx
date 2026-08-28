import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Copy, Check, X, Loader2 } from "lucide-react";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import { usePageMeta } from "../../lib/usePageMeta";
import { loginUser, registerUser, forgotPassword, resetPassword } from "../../services/api";

export default function AccountLogin() {
  usePageMeta(
    "Sign In | Grover Bespoke",
    "Sign in or create your Grover Bespoke account to track orders, view history and more."
  );
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || "/account";

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Forgot / reset password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotStage, setForgotStage] = useState<"email" | "link" | "reset" | "done">("email");
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotBusy, setForgotBusy] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [copied, setCopied] = useState(false);

  // If the user lands on ?reset=TOKEN (e.g. from an emailed link), open the reset modal directly
  const params = new URLSearchParams(location.search);
  const urlResetToken = params.get("reset");

  useEffect(() => {
    if (urlResetToken) {
      setResetToken(urlResetToken);
      setForgotStage("reset");
      setForgotOpen(true);
      params.delete("reset");
      navigate("/account/login", { replace: true, state: location.state });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(resetLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const handleForgotRequest = async () => {
    setForgotError("");
    if (!forgotEmail.trim()) { setForgotError("Please enter your email address"); return; }
    setForgotBusy(true);
    try {
      const res = await forgotPassword(forgotEmail.trim());
      setResetToken(res.reset_token);
      setResetLink(res.reset_link);
      setForgotStage("link");
    } catch (err) {
      setForgotError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setForgotBusy(false);
    }
  };

  const handleResetSubmit = async () => {
    setForgotError("");
    if (!newPassword || newPassword.length < 6) { setForgotError("Password must be at least 6 characters"); return; }
    setForgotBusy(true);
    try {
      await resetPassword(resetToken, newPassword);
      setForgotStage("done");
      setPassword("");
    } catch (err) {
      setForgotError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setForgotBusy(false);
    }
  };

  const handleCloseForgot = () => {
    setForgotOpen(false);
    setForgotError("");
    setForgotStage("email");
    setNewPassword("");
  };

  const handleSubmit = async () => {
    setError("");
    try {
      setBusy(true);
      const data =
        mode === "signup"
          ? await registerUser(name.trim(), email.trim(), password, phone.trim() || undefined)
          : await loginUser(email.trim(), password);
      localStorage.setItem("user_token", data.token);
      localStorage.setItem("user_name", data.user.name);
      localStorage.setItem("user_email", data.user.email);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app-shell">
      <section className="relative flex min-h-screen w-full flex-col bg-paper-warm">
        <Navbar variant="dark" />
        <div className="flex flex-1 flex-col items-center justify-center px-4 py-16">
          <div className="w-full max-w-md">
            <p className="section-kicker mb-2 text-center">Grover Bespoke</p>
            <h1 className="heading-h2 mb-8 text-center">
              My <span className="italic">Account</span>
            </h1>

            <div className="mb-6 grid grid-cols-2 rounded-full border border-black/10 bg-white p-1 shadow-sm">
              {(["signin", "signup"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setError(""); }}
                  className={`rounded-full py-2.5 text-[11px] font-semibold uppercase tracking-widest transition ${
                    mode === m ? "bg-black text-white" : "text-gray-500 hover:text-black"
                  }`}
                >
                  {m === "signin" ? "Sign In" : "Create Account"}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm space-y-4">
              <p className="text-xs leading-relaxed text-gray-400">
                An account is optional — you can always order without one. Signing up lets you track orders and view your full order history.
              </p>

              {mode === "signup" && (
                <>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name"
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400" />
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (optional)"
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400" />
                </>
              )}
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address"
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400" />
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()} placeholder={mode === "signup" ? "Password (min 6 characters)" : "Password"}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 pr-12 text-sm outline-none focus:border-gray-400" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {mode === "signin" && (
                <div className="-mt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => { setForgotOpen(true); setForgotStage("email"); setForgotEmail(email); setForgotError(""); }}
                    className="text-xs text-gray-500 underline-offset-2 transition hover:text-black hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {error && <p className="text-xs text-red-500">{error}</p>}

              <button
                onClick={handleSubmit}
                disabled={busy || !email || !password || (mode === "signup" && !name.trim())}
                className="w-full rounded-lg bg-black py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-40"
              >
                {busy ? "Please wait..." : mode === "signup" ? "Create Account" : "Sign In"}
              </button>

              <p className="pt-1 text-center text-xs text-gray-400">
                {mode === "signin" ? (
                  <>New here?{" "}
                    <button onClick={() => { setMode("signup"); setError(""); }} className="underline underline-offset-2 hover:text-black">
                      Create an account
                    </button>
                  </>
                ) : (
                  <>Already registered?{" "}
                    <button onClick={() => { setMode("signin"); setError(""); }} className="underline underline-offset-2 hover:text-black">
                      Sign in instead
                    </button>
                  </>
                )}
              </p>
            </div>

            <p className="mt-6 text-center text-xs text-gray-400">
              Just browsing?{" "}
              <Link to="/" className="underline underline-offset-2 hover:text-black">Continue without an account</Link>
            </p>
          </div>
        </div>
      </section>

      {/* FORGOT / RESET PASSWORD MODAL */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={handleCloseForgot} />

          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900" style={{ fontFamily: "var(--font-display)" }}>
                {forgotStage === "done" ? "Password updated" : "Reset password"}
              </h3>
              <button onClick={handleCloseForgot} className="text-gray-400 transition hover:text-gray-700" aria-label="Close">
                <X size={20} />
              </button>
            </div>

            {forgotError && (
              <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-xs text-red-600">{forgotError}</div>
            )}

            {forgotStage === "email" && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">Enter the email address for your account and we'll give you a link to reset your password.</p>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Email address"
                  onKeyDown={(e) => e.key === "Enter" && handleForgotRequest()}
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400"
                />
                <button
                  onClick={handleForgotRequest}
                  disabled={forgotBusy}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-black py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-40"
                >
                  {forgotBusy && <Loader2 size={16} className="animate-spin" />}
                  Get reset link
                </button>
              </div>
            )}

            {forgotStage === "link" && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">
                  No email service is configured on this site, so here's your one-time reset link. It expires in 1 hour. Copy it and open it (or use it here) to set a new password.
                </p>
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5">
                  <code className="flex-1 truncate text-xs text-gray-600">{resetLink}</code>
                  <button onClick={handleCopyLink} className="flex shrink-0 items-center gap-1 text-xs font-medium text-gray-600 transition hover:text-black">
                    {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <button
                  onClick={() => { setResetToken(resetToken); setForgotStage("reset"); setForgotError(""); }}
                  className="w-full rounded-lg bg-black py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
                >
                  Continue to set new password
                </button>
              </div>
            )}

            {forgotStage === "reset" && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">Choose a new password for your account.</p>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password (min 6 characters)"
                    onKeyDown={(e) => e.key === "Enter" && handleResetSubmit()}
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 pr-12 text-sm outline-none focus:border-gray-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-600"
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <button
                  onClick={handleResetSubmit}
                  disabled={forgotBusy}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-black py-3 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-40"
                >
                  {forgotBusy && <Loader2 size={16} className="animate-spin" />}
                  Update password
                </button>
              </div>
            )}

            {forgotStage === "done" && (
              <div className="space-y-4">
                <p className="text-sm text-green-700">Your password has been updated. You can now sign in with your new password.</p>
                <button
                  onClick={handleCloseForgot}
                  className="w-full rounded-lg bg-black py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
                >
                  Back to sign in
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
