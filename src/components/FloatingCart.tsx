import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";

export default function FloatingCart() {
  const { itemCount, openSideCart } = useCart();
  const { pathname } = useLocation();

  if (pathname.startsWith("/dashboard")) return null;

  return (
    <motion.button
      type="button"
      onClick={openSideCart}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      className="fixed bottom-6 right-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-black text-white shadow-lg shadow-black/25 lg:flex"
      aria-label="Open cart"
    >
      <ShoppingBag className="h-6 w-6" strokeWidth={1.5} />
      {itemCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-black">
          {itemCount}
        </span>
      )}
    </motion.button>
  );
}
