import { useLocation, useNavigate, Link } from "react-router-dom";
import { Check, Home, Package } from "lucide-react";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import { PageHeader, PageShell } from "../components/design-system";
import { usePageMeta } from "../lib/usePageMeta";

export default function ThankYou() {
  usePageMeta("Thank You | Grover Bespoke", "Thank you for choosing Grover Bespoke. We will be in touch with you shortly.");
  const { state } = useLocation();
  const navigate = useNavigate();
  const ref = state?.reference as string | undefined;
  const type = state?.type as "order" | "enquiry" | "payment" | "payment_pending" | undefined;

  if (!ref || !type) {
    return (
      <PageShell>
        <div className="bg-paper-cool">
          <Navbar />
          <PageHeader eyebrow="Home / Thank You" title="Thank You" />
        </div>
        <main className="flex flex-col items-center justify-center px-6 py-24">
          <div className="rounded-2xl bg-white p-12 shadow-sm text-center max-w-lg w-full">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900">Thank You</h2>
            <p className="mt-3 text-sm text-gray-500">Your submission has been received.</p>
            <div className="mt-8 flex items-center justify-center gap-4">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#2a2a2a]"
              >
                <Home className="h-4 w-4" />
                Home
              </Link>
              <Link
                to="/category/men"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#2a2a2a]"
              >
                <Package className="h-4 w-4" />
                Shop Men
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </PageShell>
    );
  }

  const messages: Record<string, string> = {
    order: "Your order has been submitted successfully. Our team will review it and get back to you shortly.",
    enquiry: "Your enquiry has been submitted successfully. Our team will get back to you shortly.",
    payment: "Your payment is confirmed. Our team will review your order and keep you updated.",
    payment_pending: "We received your payment response and are confirming its final status. Please keep this reference for support and do not submit another payment.",
  };

  return (
    <PageShell>
      <div className="bg-paper-cool">
        <Navbar />
        <PageHeader eyebrow="Home / Thank You" title="Thank You" />
      </div>
      <main className="flex flex-col items-center justify-center px-6 py-24">
        <div className="rounded-2xl bg-white p-12 shadow-sm text-center max-w-lg w-full">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
            Reference No.
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-gray-900 tracking-wide">
            {ref}
          </p>
          <p className="mt-5 text-sm text-gray-500 leading-relaxed">
            {messages[type]}
          </p>
          <button
            type="button"
            onClick={() => navigate("/category/men")}
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#1a1a1a] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#2a2a2a]"
          >
            <Package className="h-4 w-4" />
            Continue Shopping
          </button>
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
