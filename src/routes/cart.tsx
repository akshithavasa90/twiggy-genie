
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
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

const API_URL = "http://https://twiggy-genie-7py9.onrender.com";

function CartPage() {
  const { lines, totals, setQuantity, clear } = useCart();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");

  const placeOrder = async () => {
    const token = sessionStorage.getItem("twiggy_token") || "";

    if (!token) {
      setMessage("Please connect your evaluation token in the Chat page first.");
      return;
    }

    if (lines.length === 0 || busy) return;

    setBusy(true);
    setMessage("");

    const request = async (path: string, options: RequestInit = {}) => {
      const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : data.detail?.message || JSON.stringify(data.detail) || "Request failed",
        );
      }

      return data;
    };

    try {
      // Synchronize cart quantities with the backend.
      for (const line of lines) {
        await request(
          `/api/cart/items/${encodeURIComponent(line.dishId)}`,
          { method: "DELETE" },
        );

        await request("/api/cart/items", {
          method: "POST",
          body: JSON.stringify({
            dish_id: line.dishId,
            quantity: line.quantity,
          }),
        });
      }

      let preview = await request("/api/orders/preview", {
        method: "POST",
        body: JSON.stringify({ high_value_confirmed: false }),
      });

      if (preview.status === "additional_confirmation_required") {
        const confirmed = window.confirm(
          "Your order total is above ₹2,000. Do you want to continue?",
        );

        if (!confirmed) {
          setMessage("Order confirmation cancelled.");
          return;
        }

        preview = await request("/api/orders/preview", {
          method: "POST",
          body: JSON.stringify({ high_value_confirmed: true }),
        });
      }

      if (preview.status !== "preview_ready") {
        throw new Error(preview.message || "Could not prepare your order.");
      }

      const confirmed = window.confirm(
        `Confirm your order?\n\nRestaurant: ${preview.restaurant}\nTotal: ${formatRupees(preview.subtotal)}\n\nContinue?`,
      );

      if (!confirmed) {
        setMessage("Order confirmation cancelled.");
        return;
      }

      const result = await request("/api/orders/place", {
        method: "POST",
        body: JSON.stringify({
          confirmation_id: preview.confirmation_id,
        }),
      });

      const newOrderId = result.order_id || result.order?.order_id;

      if (!newOrderId) {
        throw new Error("Order was submitted, but its ID was not returned.");
      }

      const previousOrders = JSON.parse(
        sessionStorage.getItem("twiggy_orders") || "[]",
      );

      sessionStorage.setItem(
        "twiggy_orders",
        JSON.stringify([...previousOrders, newOrderId]),
      );

      setOrderId(newOrderId);
      clear();
      setMessage("Your order was placed successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not place your order.",
      );
    } finally {
      setBusy(false);
    }
  };

  if (lines.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <PageHeader title="My Cart" description="Dishes you add are collected here." />

        {message && (
          <p className="mb-4 rounded-xl border border-border p-4 text-sm">
            {message}
          </p>
        )}

        {orderId && (
          <div className="mb-4 rounded-xl border border-border p-4">
            <p className="font-semibold">Order ID: {orderId}</p>
            <Link to="/orders" className="mt-2 inline-block text-primary underline">
              Track your order
            </Link>
          </div>
        )}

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
                {line.restaurantName && (
                  <p className="truncate text-sm text-muted-foreground">
                    {line.restaurantName}
                  </p>
                )}
                <p className="mt-1 text-sm text-muted-foreground">
                  {formatRupees(line.unitPrice)} each
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-2">
                <span className="font-bold text-foreground">
                  {formatRupees(line.unitPrice * line.quantity)}
                </span>

                <div className="flex items-center gap-1 rounded-full border border-border p-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-full"
                    aria-label={`Decrease ${line.name}`}
                    onClick={() => setQuantity(line.dishId, line.quantity - 1)}
                  >
                    <Minus className="size-4" />
                  </Button>

                  <span className="w-6 text-center text-sm font-semibold">
                    {line.quantity}
                  </span>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-full"
                    aria-label={`Increase ${line.name}`}
                    onClick={() => setQuantity(line.dishId, line.quantity + 1)}
                  >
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
            <span className="text-lg font-bold">
              {formatRupees(totals.subtotal)}
            </span>
          </div>

          <Button
            className="mt-5 w-full rounded-full"
            disabled={busy}
            onClick={placeOrder}
          >
            {busy ? "Processing..." : "Place order"}
          </Button>

          {message && (
            <p className="mt-3 text-center text-sm text-muted-foreground">
              {message}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
