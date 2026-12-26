
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { Dish } from "@/lib/catalog/types";
import {
  addLine,
  cartTotals,
  setLineQuantity,
  type CartLine,
  type CartTotals,
} from "./totals";

interface CartContextValue {
  lines: CartLine[];
  totals: CartTotals;
  addDish: (dish: Dish, restaurantName?: string) => void;
  setQuantity: (dishId: string, quantity: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "twiggy_cart";

function loadCart(): CartLine[] {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(loadCart);

  const updateLines = (updater: (previous: CartLine[]) => CartLine[]) => {
    setLines((previous) => {
      const updated = updater(previous);

      if (typeof window !== "undefined") {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }

      return updated;
    });
  };

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      totals: cartTotals(lines),

      addDish: (dish, restaurantName) =>
        updateLines((previous) =>
          addLine(previous, {
            dishId: dish.id,
            restaurantId: dish.restaurant_id,
            name: dish.name,
            unitPrice: dish.price,
            ...(restaurantName ? { restaurantName } : {}),
          }),
        ),

      setQuantity: (dishId, quantity) =>
        updateLines((previous) =>
          setLineQuantity(previous, dishId, quantity),
        ),

      clear: () => updateLines(() => []),
    }),
    [lines],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);

  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return ctx;
}
