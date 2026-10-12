import { AnimatePresence, motion } from "framer-motion";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function SideCart() {
  const { items, itemCount, subtotal, sideCartOpen, removeItem, updateQuantity, closeSideCart } = useCart();

  return (
    <AnimatePresence>
      {sideCartOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSideCart}
          />
          <motion.div
            className="fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col bg-white shadow-xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 250 }}
          >
            <div className="flex items-center justify-between border-b px-4 py-4">
              <h2 className="text-lg font-semibold">Your Cart ({itemCount})</h2>
              <button
                onClick={closeSideCart}
                className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {items.length === 0 ? (
                <div className="mt-16 flex flex-col items-center gap-3 text-gray-400">
                  <ShoppingBag size={48} strokeWidth={1.5} />
                  <p className="text-sm">Your cart is empty</p>
                </div>
              ) : (
                <ul className="divide-y">
                  {items.map((item) => (
                    <li key={`${item.productId}-${item.colorId ?? ""}-${item.sizeId ?? ""}`} className="flex gap-3 py-4">
                      <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-gray-300">
                            <ShoppingBag size={24} />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-1 flex-col justify-between text-sm">
                        <div>
                          <p className="font-medium text-gray-900">{item.name}</p>
                          {(item.colorName || item.sizeLabel) && (
                            <p className="mt-0.5 text-gray-500">
                              {[item.colorName, item.sizeLabel].filter(Boolean).join(" / ")}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="font-semibold">
                            ₹{item.price.toFixed(2)}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() =>
                                updateQuantity(item.productId, item.colorId, item.sizeId, item.quantity - 1)
                              }
                              className="rounded p-0.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="w-6 text-center text-sm font-medium text-gray-900">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.productId, item.colorId, item.sizeId, item.quantity + 1)
                              }
                              className="rounded p-0.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(item.productId, item.colorId, item.sizeId)}
                        className="self-start rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t px-4 py-4">
              <div className="mb-4 flex items-center justify-between text-base font-semibold">
                <span>Subtotal</span>
                <span>
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <Link
                  to="/cart"
                  onClick={closeSideCart}
                  className="w-full rounded-md border border-gray-300 px-4 py-2.5 text-center text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  View Cart
                </Link>
                <Link
                  to="/checkout"
                  onClick={closeSideCart}
                  className="w-full rounded-md bg-black px-4 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-gray-800"
                >
                  Checkout
                </Link>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
