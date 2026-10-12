import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { useCart } from "../context/CartContext";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import { PageHeader, PageShell } from "../components/design-system";
import { usePageMeta } from "../lib/usePageMeta";

export default function Cart() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  usePageMeta("Shopping Cart | Grover Bespoke", "Review the bespoke items in your shopping cart before checkout at Grover Bespoke.");

  if (items.length === 0) {
    return (
      <PageShell>
        <div className="bg-paper-cool">
          <Navbar />
          <PageHeader
            eyebrow="Home / Cart"
            title="Shopping Cart"
            subtitle="Review your selected items"
          />
        </div>
        <main className="flex flex-col items-center justify-center px-6 py-24">
          <ShoppingBag className="mb-4 h-16 w-16 text-gray-300" />
          <h2 className="text-xl font-light text-gray-900">Your cart is empty</h2>
          <p className="mt-2 text-sm text-gray-500">Looks like you haven't added anything yet.</p>
          <Link
            to="/category/men"
            className="button-base button-primary mt-8 inline-flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Link>
        </main>
        <Footer />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="bg-paper-cool">
        <Navbar />
        <PageHeader
          eyebrow="Home / Cart"
          title="Shopping Cart"
          subtitle="Review your selected items"
        />
      </div>
      <main className="px-6 pb-24 pt-16 lg:px-12 lg:pt-20">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-hidden rounded-[18px] bg-white shadow-[0_18px_60px_rgba(0,0,0,0.04)]">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Quantity</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4" />
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const key = `${item.productId}-${item.colorId ?? ""}-${item.sizeId ?? ""}`;
                  const lineTotal = item.price * item.quantity;
                  return (
                    <tr key={key} className="border-b border-gray-50 last:border-0">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <img
                            src={item.image_url ?? "/placeholder.png"}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            className="h-16 w-16 flex-shrink-0 rounded-lg object-cover"
                          />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{item.name}</p>
                            {(item.colorName || item.sizeLabel) && (
                              <p className="mt-0.5 text-xs text-gray-400">
                                {[item.colorName, item.sizeLabel].filter(Boolean).join(" / ")}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        ₹{item.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-2 py-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.colorId, item.sizeId, item.quantity - 1)
                            }
                            className="text-gray-400 hover:text-gray-700"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[20px] text-center text-sm font-medium text-gray-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.colorId, item.sizeId, item.quantity + 1)
                            }
                            className="text-gray-400 hover:text-gray-700"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        ₹{lineTotal.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.colorId, item.sizeId)}
                          className="text-gray-300 transition hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="border-t border-gray-100 px-6 py-4">
              <Link
                to="/category/men"
                className="inline-flex items-center gap-1.5 text-xs text-gray-400 transition hover:text-gray-700"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Continue Shopping
              </Link>
            </div>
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
            <Link
              to="/checkout"
              className="button-base button-primary mt-6 flex w-full items-center justify-center"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
