import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import "react-phone-number-input/style.css";
import { useCart } from "../context/CartContext";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import { PageHeader, Field, PageShell } from "../components/design-system";
import {
  createRazorpayCheckoutOrder,
  verifyRazorpayCheckoutPayment,
} from "../services/api";
import { usePageMeta } from "../lib/usePageMeta";

type RazorpayPaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayFailureResponse = {
  error?: { description?: string };
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  notes: { reference: string };
  theme: { color: string };
  modal: { ondismiss: () => void };
  handler: (response: RazorpayPaymentResponse) => void;
};

type RazorpayCheckout = {
  open: () => void;
  on: (event: "payment.failed", handler: (response: RazorpayFailureResponse) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayCheckout;
  }
}

let razorpayScriptPromise: Promise<void> | null = null;

function RazorpayMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 text-[#3395ff]" fill="currentColor">
      <path d="M22.436 0 10.526 7.773l-1.174 4.276 6.625-4.297L11.65 24h4.391l6.395-24ZM14.26 10.098 3.389 17.166 1.564 24h9.008l3.688-13.902Z" />
    </svg>
  );
}

function loadRazorpayCheckout() {
  if (window.Razorpay) return Promise.resolve();
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) resolve();
      else {
        razorpayScriptPromise = null;
        reject(new Error("Razorpay Checkout could not be loaded."));
      }
    };
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new Error("Could not load Razorpay Checkout. Please try again."));
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

export default function Checkout() {
  usePageMeta("Checkout | Grover Bespoke", "Complete your bespoke order securely at Grover Bespoke.");
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState<string | undefined>();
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
    if (!contactNumber || !isValidPhoneNumber(contactNumber)) {
      setError("Enter a valid phone number and select its country code.");
      return;
    }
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
      const order = await createRazorpayCheckoutOrder(payload);
      await loadRazorpayCheckout();
      const Razorpay = window.Razorpay;
      if (!Razorpay) throw new Error("Razorpay Checkout could not be loaded.");
      const checkout = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Grover Bespoke",
        description: `Order ${order.reference}`,
        order_id: order.razorpayOrderId,
        prefill: {
          name: `${firstName} ${lastName}`.trim(),
          email,
          contact: contactNumber,
        },
        notes: { reference: order.reference },
        theme: { color: "#1a1a1a" },
        modal: { ondismiss: () => setLoading(false) },
        handler: (response) => {
          void (async () => {
            try {
              const verification = await verifyRazorpayCheckoutPayment(response);
              clearCart();
              navigate("/thank-you", {
                state: {
                  reference: verification.reference || order.reference,
                  type: verification.paymentStatus === "paid" ? "payment" : "payment_pending",
                },
              });
            } catch {
              clearCart();
              navigate("/thank-you", { state: { reference: order.reference, type: "payment_pending" } });
            } finally {
              setLoading(false);
            }
          })();
        },
      });

      checkout.on("payment.failed", (response) => {
        setError(response.error?.description || "Payment failed. Please try again.");
        setLoading(false);
      });
      checkout.open();
      setLoading(false);
    } catch (err: any) {
      setError(err.message || "Checkout failed. Please try again.");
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
          subtitle="Complete your order securely with Razorpay"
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
                  <PhoneInput
                    className={`${inputClass} checkout-phone-input`}
                    defaultCountry="IN"
                    international
                    countryCallingCodeEditable={false}
                    countryOptionsOrder={["IN", "US", "GB", "AE", "CA", "AU", "PK"]}
                    flags={flags}
                    value={contactNumber}
                    onChange={setContactNumber}
                    countrySelectProps={{ "aria-label": "Select country calling code" }}
                    numberInputProps={{
                      autoComplete: "tel",
                      className: "PhoneInputInput min-w-0 bg-transparent px-3 py-0 text-sm outline-none",
                      "aria-label": "Contact number",
                      required: true,
                    }}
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
                {loading ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                    Preparing secure payment...
                  </span>
                ) : (
                  <span className="inline-flex items-center justify-center gap-2">
                    <RazorpayMark />
                    Pay with Razorpay
                  </span>
                )}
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
