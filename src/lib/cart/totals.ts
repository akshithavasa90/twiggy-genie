export interface CartLine {
  dishId: string;
  restaurantId: string;
  name: string;
  restaurantName?: string;
  unitPrice: number;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
}

export function cartTotals(lines: CartLine[]): CartTotals {
  let itemCount = 0;
  let subtotal = 0;
  for (const line of lines) {
    itemCount += line.quantity;
    subtotal += line.unitPrice * line.quantity;
  }
  return { itemCount, subtotal };
}

export function addLine(lines: CartLine[], line: Omit<CartLine, "quantity">): CartLine[] {
  const existing = lines.find((l) => l.dishId === line.dishId);
  if (!existing) return [...lines, { ...line, quantity: 1 }];
  return lines.map((l) => (l.dishId === line.dishId ? { ...l, quantity: l.quantity + 1 } : l));
}

export function setLineQuantity(
  lines: CartLine[],
  dishId: string,
  quantity: number,
): CartLine[] {
  if (quantity <= 0) return lines.filter((l) => l.dishId !== dishId);
  return lines.map((l) => (l.dishId === dishId ? { ...l, quantity } : l));
}
