import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'dripco_cart';
const MAX_QTY = 20;

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// The cart lives in the browser (localStorage) until checkout, when it
// becomes an order in the database via POST /api/orders.
export function CartProvider({ children }) {
  const [lines, setLines] = useState(loadCart);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch { /* private mode */ }
  }, [lines]);

  const value = useMemo(() => {
    const add = (item, qty = 1) =>
      setLines((prev) => {
        const found = prev.find((l) => l.id === item.id);
        if (found) {
          return prev.map((l) => (l.id === item.id ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + qty) } : l));
        }
        return [...prev, { id: item.id, name: item.name, price: item.price, image_url: item.image_url, quantity: qty }];
      });
    const setQuantity = (id, qty) =>
      setLines((prev) =>
        qty <= 0 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, quantity: Math.min(MAX_QTY, qty) } : l))
      );
    const remove = (id) => setLines((prev) => prev.filter((l) => l.id !== id));
    const clear = () => setLines([]);
    const count = lines.reduce((n, l) => n + l.quantity, 0);
    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    return { lines, add, setQuantity, remove, clear, count, subtotal, MAX_QTY };
  }, [lines]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
