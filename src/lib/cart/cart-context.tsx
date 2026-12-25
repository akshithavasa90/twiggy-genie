import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import type { Dish } from "@/lib/catalog/types";

import { addLine, cartTotals, setLineQuantity, type CartLine, type CartTotals } from "./totals";

interface CartContextValue {
  lines: CartLine[];
  totals: CartTotals;
  addDish: (dish: Dish, restaurantName?: string) => void;
  setQuantity: (dishId: string, quantity: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

/**
 * In-memory cart for the frontend stage. The cart will move behind the
 * Commerce API once the backend exists; keep callers on this hook.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      totals: cartTotals(lines),
      addDish: (dish, restaurantName) =>
        setLines((prev) =>
          addLine(prev, {
            dishId: dish.id,
            restaurantId: dish.restaurant_id,
            name: dish.name,
            unitPrice: dish.price,
            ...(restaurantName ? { restaurantName } : {}),
          }),
        ),
      setQuantity: (dishId, quantity) => setLines((prev) => setLineQuantity(prev, dishId, quantity)),
      clear: () => setLines([]),
    }),
    [lines],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
