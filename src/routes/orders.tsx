
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Receipt, RefreshCw } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/section-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatRupees } from "@/lib/format";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "My Orders — Twiggy Genie" },
      { name: "description", content: "Track current and past Twiggy Genie orders." },
      { property: "og:title", content: "My Orders — Twiggy Genie" },
      { property: "og:description", content: "Track current and past Twiggy Genie orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrdersPage,
});

const API_URL = "http://https://twiggy-genie-7py9.onrender.com";

type Order = {
  order_id: string;
  status: string;
  total?: number;
  subtotal?: number;
  items?: Array<{
    name?: string;
    dish_name?: string;
    quantity?: number;
    price?: number;
  }>;
};

function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("twiggy_token") || "";
      const ids: string[] = JSON.parse(
        sessionStorage.getItem("twiggy_orders") || "[]",
      );

      if (!token) {
        throw new Error("Please connect your evaluation token on the Chat page.");
      }

      const results = await Promise.all(
        ids.map(async (id) => {
          const response = await fetch(
            `${API_URL}/api/orders/${encodeURIComponent(id)}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          const data = await response.json();

          if (!response.ok) {
            throw new Error(
              typeof data.detail === "string"
                ? data.detail
                : data.detail?.message || "Could not fetch order.",
            );
          }

          return data.order || data;
        }),
      );

      setOrders(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();

    const interval = window.setInterval(() => {
      void loadOrders();
    }, 15000);

    return () => window.clearInterval(interval);
  }, [loadOrders]);

  const activeOrders = orders.filter(
    (order) => !["DELIVERED", "CANCELLED"].includes(order.status),
  );

  const pastOrders = orders.filter(
    (order) => ["DELIVERED", "CANCELLED"].includes(order.status),
  );

  const renderOrders = (items: Order[]) => {
    if (loading && orders.length === 0) {
      return <p className="py-8 text-center text-sm text-muted-foreground">Loading orders...</p>;
    }

    if (items.length === 0) {
      return (
        <EmptyState
          icon={Receipt}
          title="No orders found"
          description="Your placed orders will appear here."
          action={
            <Button asChild variant="secondary" className="rounded-full">
              <Link to="/discover">Discover Restaurants</Link>
            </Button>
          }
        />
      );
    }

    return (
      <div className="space-y-4">
        {items.map((order) => (
          <div
            key={order.order_id}
            className="rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold">Order #{order.order_id}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Total: {formatRupees(order.total ?? order.subtotal ?? 0)}
                </p>
              </div>

              <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                {order.status.replaceAll("_", " ")}
              </span>
            </div>

            {order.items?.length ? (
              <div className="mt-4 space-y-2 border-t border-border pt-3">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between gap-3 text-sm">
                    <span>{item.name || item.dish_name || "Dish"} × {item.quantity || 1}</span>
                    {item.price !== undefined && (
                      <span>{formatRupees(item.price)}</span>
                    )}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader
        title="My Orders"
        description="Track your current and past orders."
        action={
          <Button variant="outline" size="sm" onClick={() => void loadOrders()} disabled={loading}>
            <RefreshCw className="mr-2 size-4" />
            Refresh
          </Button>
        }
      />

      {error && (
        <p className="mb-4 rounded-xl border border-border p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <Tabs defaultValue="active">
        <TabsList className="rounded-full">
          <TabsTrigger value="active" className="rounded-full px-5">
            Active ({activeOrders.length})
          </TabsTrigger>
          <TabsTrigger value="past" className="rounded-full px-5">
            Past ({pastOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          {renderOrders(activeOrders)}
        </TabsContent>

        <TabsContent value="past" className="mt-4">
          {renderOrders(pastOrders)}
        </TabsContent>
      </Tabs>
    </div>
  );
}
