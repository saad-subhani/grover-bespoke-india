import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useCart } from "../context/CartContext";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import { PageHeader, Field, PageShell } from "../components/design-system";
import { submitCheckout } from "../services/api";
import { usePageMeta } from "../lib/usePageMeta";

export default function Checkout() {
  usePageMeta("Checkout | Grover Bespoke", "Complete your bespoke order securely at Grover Bespoke.");
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (items.length === 0) {
      navigate("/cart", { replace: true });
    }
  }, [items, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        firstName,
        lastName,
        email,
        contactNumber,
        address,
        message,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          currency: i.currency,
          quantity: i.quantity,
          colorName: i.colorName,
          sizeLabel: i.sizeLabel,
        })),
      };
      const result = await submitCheckout(payload);
      navigate("/thank-you", { state: { reference: result.reference, type: "order" } });
      clearCart();
    } catch (err: any) {
      setError(err.message || "Checkout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) return null;

  const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-400";

  return (
    <PageShell>
      <div className="bg-paper-cool">
        <Navbar />
        <PageHeader
          eyebrow="Home / Checkout"
          title="Checkout"
          subtitle="Review your order and submit your enquiry"
        />
      </div>
      <main className="px-6 pb-24 pt-16 lg:px-12 lg:pt-20">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,760px)_340px]">
          <div className="rounded-[18px] bg-white px-8 py-10 shadow-[0_18px_60px_rgba(0,0,0,0.04)] md:px-12 md:py-12">
            <Link
              to="/cart"
              className="mb-6 inline-flex items-center gap-1.5 text-xs text-gray-400 transition hover:text-gray-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Cart
            </Link>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Field label="First Name *">
                  <input
                    className={inputClass}
                    placeholder="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </Field>
                <Field label="Last Name">
                  <input
                    className={inputClass}
                    placeholder="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </Field>
                <Field label="Email Address *">
                  <input
                    className={inputClass}
                    placeholder="Ex. jhon.doe@example.com"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Field>
                <Field label="Contact Number *">
                  <input
                    className={inputClass}
                    placeholder="Eg. 9808080885"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    required
                  />
                </Field>
                <Field label="Address *" className="md:col-span-2">
                  <input
                    className={inputClass}
                    placeholder="Eg. New Delhi"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </Field>
                <Field label="Message" className="md:col-span-2">
                  <textarea
                    className={`${inputClass} min-h-[80px] resize-none`}
                    placeholder="Anything specific you'd like to mention..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </Field>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-8 h-[52px] w-full rounded-lg bg-[#1a1a1a] text-sm font-semibold text-white transition hover:bg-[#2a2a2a] disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit Order Enquiry"}
              </button>
            </form>
          </div>

          <div className="rounded-[18px] bg-white px-8 py-9 shadow-[0_18px_60px_rgba(0,0,0,0.08)] lg:sticky lg:top-8">
            <h3 className="text-base font-semibold text-gray-900">Order Summary</h3>
            <div className="mt-5 space-y-3">
              {items.map((item) => {
                const key = `${item.productId}-${item.colorId ?? ""}-${item.sizeId ?? ""}`;
                return (
                  <div key={key} className="flex items-start gap-3">
                    <img
                      src={item.image_url ?? "/placeholder.png"}
                      alt={item.name}
                      loading="lazy"
                      decoding="async"
                      className="h-12 w-12 flex-shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-900">{item.name}</p>
                      {(item.colorName || item.sizeLabel) && (
                        <p className="text-xs text-gray-400">
                          {[item.colorName, item.sizeLabel].filter(Boolean).join(" / ")}
                        </p>
                      )}
                      <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 border-t border-gray-100 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold text-gray-900">
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
