import { createFileRoute, Link } from "@tanstack/react-router";
import { Receipt } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/section-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

function OrdersPage() {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader title="My Orders" description="Your current and past orders." />
      <Tabs defaultValue="active">
        <TabsList className="rounded-full">
          <TabsTrigger value="active" className="rounded-full px-5">
            Active
          </TabsTrigger>
          <TabsTrigger value="past" className="rounded-full px-5">
            Past
          </TabsTrigger>
        </TabsList>
        <TabsContent value="active" className="mt-4">
          <EmptyState
            icon={Receipt}
            title="No active orders"
            description="Ordering isn't available yet, so there is nothing to track."
            action={
              <Button asChild variant="secondary" className="rounded-full">
                <Link to="/discover">Discover Restaurants</Link>
              </Button>
            }
          />
        </TabsContent>
        <TabsContent value="past" className="mt-4">
          <EmptyState icon={Receipt} title="No past orders" description="Completed orders will be listed here." />
        </TabsContent>
      </Tabs>
    </div>
  );
}
