import { describe, expect, it } from "vitest";

import { addLine, cartTotals, setLineQuantity, type CartLine } from "@/lib/cart/totals";

const base = { restaurantId: "r1", name: "Dish", unitPrice: 120 };

describe("cart totals", () => {
  it("sums price times quantity and counts items", () => {
    const lines: CartLine[] = [
      { ...base, dishId: "d1", quantity: 2 },
      { ...base, dishId: "d2", unitPrice: 60, quantity: 1 },
    ];
    expect(cartTotals(lines)).toEqual({ itemCount: 3, subtotal: 300 });
  });

  it("adding the same dish again raises its quantity and keeps its ID", () => {
    const once = addLine([], { ...base, dishId: "D0042" });
    const twice = addLine(once, { ...base, dishId: "D0042" });
    expect(twice).toHaveLength(1);
    expect(twice[0]).toMatchObject({ dishId: "D0042", quantity: 2 });
  });

  it("setting quantity to zero removes the line", () => {
    const lines = addLine([], { ...base, dishId: "d1" });
    expect(setLineQuantity(lines, "d1", 0)).toEqual([]);
  });
});
