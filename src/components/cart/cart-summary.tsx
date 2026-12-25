import { Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart/cart-context";
import { formatRupees } from "@/lib/format";

/** Live cart panel. Reads the shared cart, so it updates wherever items are added. */
export function CartSummary({ showViewCart = true }: { showViewCart?: boolean }) {
  const { lines, totals, setQuantity } = useCart();

  return (
    <section aria-label="Cart summary" className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">Your cart</h2>
        <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
          {totals.itemCount} {totals.itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      {lines.length === 0 ? (
        <EmptyState
          compact
          icon={ShoppingBag}
          title="Cart is empty"
          description="Dishes you add will show up here."
        />
      ) : (
        <ul className="space-y-3">
          {lines.map((line) => (
            <li key={line.dishId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{line.name}</p>
                <p className="text-xs text-muted-foreground">{formatRupees(line.unitPrice * line.quantity)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1 rounded-full border border-border p-0.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 rounded-full"
                  aria-label={`Decrease ${line.name}`}
                  onClick={() => setQuantity(line.dishId, line.quantity - 1)}
                >
                  <Minus className="size-3.5" />
                </Button>
                <span className="w-5 text-center text-sm font-semibold">{line.quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 rounded-full"
                  aria-label={`Increase ${line.name}`}
                  onClick={() => setQuantity(line.dishId, line.quantity + 1)}
                >
                  <Plus className="size-3.5" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <span className="text-sm text-muted-foreground">Subtotal</span>
        <span className="text-base font-bold text-foreground">{formatRupees(totals.subtotal)}</span>
      </div>
      {showViewCart && (
        <Button asChild variant="secondary" className="mt-3 w-full rounded-full">
          <Link to="/cart">View cart</Link>
        </Button>
      )}
    </section>
  );
}
