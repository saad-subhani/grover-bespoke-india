import React, { createContext, useContext, useReducer, useEffect, useMemo, useCallback, type ReactNode } from "react";

interface CartItem {
  productId: number;
  slug: string;
  name: string;
  image_url: string | null;
  price: number;
  currency: string;
  colorId: number | null;
  colorName: string | null;
  sizeId: number | null;
  sizeLabel: string | null;
  quantity: number;
  inventoryMode: "unlimited" | "tracked";
  availableStock: number | null;
}

interface CartState {
  items: CartItem[];
  sideCartOpen: boolean;
}

type CartAction =
  | { type: "addItem"; payload: CartItem }
  | { type: "removeItem"; payload: { productId: number; colorId: number | null; sizeId: number | null } }
  | { type: "updateQuantity"; payload: { productId: number; colorId: number | null; sizeId: number | null; quantity: number } }
  | { type: "clearCart" }
  | { type: "sideCartOpen" }
  | { type: "sideCartClosed" };

const STORAGE_KEY = "grover_cart";

function loadCart(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { items: Array.isArray(parsed.items) ? parsed.items : [], sideCartOpen: false };
    }
  } catch {
    /* ignore */
  }
  return { items: [], sideCartOpen: false };
}

function cartKey(item: { productId: number; colorId: number | null; sizeId: number | null }): string {
  return `${item.productId}-${item.colorId ?? ""}-${item.sizeId ?? ""}`;
}

function capQuantity(item: CartItem, desiredQty: number): number {
  if (item.inventoryMode === "tracked" && item.availableStock != null) {
    return Math.max(0, Math.min(desiredQty, item.availableStock));
  }
  return Math.max(0, Math.min(desiredQty, 20));
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "addItem": {
      const existingIndex = state.items.findIndex(
        (i) => i.productId === action.payload.productId && i.colorId === action.payload.colorId && i.sizeId === action.payload.sizeId
      );
      if (existingIndex >= 0) {
        const existing = state.items[existingIndex];
        const newQty = capQuantity(existing, existing.quantity + action.payload.quantity);
        if (newQty === existing.quantity) return state;
        const updated = [...state.items];
        updated[existingIndex] = { ...existing, quantity: newQty };
        return { ...state, items: updated };
      }
      const capped = { ...action.payload, quantity: capQuantity(action.payload, action.payload.quantity) };
      if (capped.quantity <= 0) return state;
      return { ...state, items: [...state.items, capped] };
    }
    case "removeItem": {
      const items = state.items.filter(
        (i) => !(i.productId === action.payload.productId && i.colorId === action.payload.colorId && i.sizeId === action.payload.sizeId)
      );
      return { ...state, items };
    }
    case "updateQuantity": {
      const idx = state.items.findIndex(
        (i) => i.productId === action.payload.productId && i.colorId === action.payload.colorId && i.sizeId === action.payload.sizeId
      );
      if (idx < 0) return state;
      const item = state.items[idx];
      const newQty = capQuantity(item, action.payload.quantity);
      if (newQty === item.quantity) return state;
      const updated = [...state.items];
      if (newQty <= 0) {
        updated.splice(idx, 1);
      } else {
        updated[idx] = { ...item, quantity: newQty };
      }
      return { ...state, items: updated };
    }
    case "clearCart":
      return { ...state, items: [] };
    case "sideCartOpen":
      return { ...state, sideCartOpen: true };
    case "sideCartClosed":
      return { ...state, sideCartOpen: false };
    default:
      return state;
  }
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  sideCartOpen: boolean;
  addItem: (item: CartItem) => void;
  removeItem: (productId: number, colorId: number | null, sizeId: number | null) => void;
  updateQuantity: (productId: number, colorId: number | null, sizeId: number | null, quantity: number) => void;
  clearCart: () => void;
  openSideCart: () => void;
  closeSideCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: state.items }));
  }, [state.items]);

  const { items, sideCartOpen } = state;

  const { itemCount, subtotal } = useMemo(
    () => ({
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    [items]
  );

  const addItem = useCallback((item: CartItem) => dispatch({ type: "addItem", payload: item }), []);
  const removeItem = useCallback(
    (productId: number, colorId: number | null, sizeId: number | null) =>
      dispatch({ type: "removeItem", payload: { productId, colorId, sizeId } }),
    []
  );
  const updateQuantity = useCallback(
    (productId: number, colorId: number | null, sizeId: number | null, quantity: number) =>
      dispatch({ type: "updateQuantity", payload: { productId, colorId, sizeId, quantity } }),
    []
  );
  const clearCart = useCallback(() => dispatch({ type: "clearCart" }), []);
  const openSideCart = useCallback(() => dispatch({ type: "sideCartOpen" }), []);
  const closeSideCart = useCallback(() => dispatch({ type: "sideCartClosed" }), []);

  const value = useMemo<CartContextValue>(
    () => ({ items, itemCount, subtotal, sideCartOpen, addItem, removeItem, updateQuantity, clearCart, openSideCart, closeSideCart }),
    [items, itemCount, subtotal, sideCartOpen, addItem, removeItem, updateQuantity, clearCart, openSideCart, closeSideCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}

export { CartProvider, useCart };
export type { CartItem };
