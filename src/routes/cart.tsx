import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/section-header";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart/cart-context";
import { formatRupees } from "@/lib/format";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "My Cart — Twiggy Genie" },
      { name: "description", content: "Review the dishes in your Twiggy Genie cart." },
      { property: "og:title", content: "My Cart — Twiggy Genie" },
      { property: "og:description", content: "Review the dishes in your Twiggy Genie cart." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { lines, totals, setQuantity, clear } = useCart();

  if (lines.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <PageHeader title="My Cart" description="Dishes you add are collected here." />
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Browse restaurants and add dishes to get started."
          action={
            <Button asChild className="rounded-full">
              <Link to="/discover">Discover Restaurants</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <PageHeader
        title="My Cart"
        description={`${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"} in your cart.`}
        action={
          <Button variant="ghost" className="rounded-full" onClick={clear}>
            <Trash2 className="size-4" aria-hidden="true" />
            Clear cart
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <ul className="space-y-3">
          {lines.map((line) => (
            <li
              key={line.dishId}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">{line.name}</p>
                {line.restaurantName && <p className="truncate text-sm text-muted-foreground">{line.restaurantName}</p>}
                <p className="mt-1 text-sm text-muted-foreground">{formatRupees(line.unitPrice)} each</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <span className="font-bold text-foreground">{formatRupees(line.unitPrice * line.quantity)}</span>
                <div className="flex items-center gap-1 rounded-full border border-border p-0.5">
                  <Button variant="ghost" size="icon" className="size-8 rounded-full" aria-label={`Decrease ${line.name}`} onClick={() => setQuantity(line.dishId, line.quantity - 1)}>
                    <Minus className="size-4" />
                  </Button>
                  <span className="w-6 text-center text-sm font-semibold">{line.quantity}</span>
                  <Button variant="ghost" size="icon" className="size-8 rounded-full" aria-label={`Increase ${line.name}`} onClick={() => setQuantity(line.dishId, line.quantity + 1)}>
                    <Plus className="size-4" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="text-lg font-bold">{formatRupees(totals.subtotal)}</span>
          </div>
          <Button className="mt-5 w-full rounded-full" disabled>
            Place order
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">Ordering isn't available yet.</p>
        </aside>
      </div>
    </div>
  );
}
