import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, Clock, MapPin, Soup, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CartSummary } from "@/components/cart/cart-summary";
import { DishCard } from "@/components/catalog/dish-card";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useCart } from "@/lib/cart/cart-context";
import { getRestaurant } from "@/lib/catalog/catalog";
import { menuQuery } from "@/lib/catalog/queries";

export const Route = createFileRoute("/restaurants/$restaurantId")({
  loader: async ({ params, context }) => {
    const restaurant = getRestaurant(params.restaurantId);
    if (!restaurant) throw notFound();
    await context.queryClient.ensureQueryData(menuQuery(restaurant.id));
    return { restaurant };
  },
  head: ({ loaderData }) => {
    const name = loaderData?.restaurant.name;
    const title = name ? `${name} — Twiggy Genie` : "Restaurant — Twiggy Genie";
    const description = loaderData?.restaurant.description ?? "Restaurant menu on Twiggy Genie.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(name ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  component: RestaurantPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl">
      <EmptyState
        icon={Soup}
        title="Restaurant not found"
        description="This restaurant isn't in the Twiggy Genie catalog."
        action={
          <Button asChild className="rounded-full">
            <Link to="/discover">Back to restaurants</Link>
          </Button>
        }
      />
    </div>
  ),
  errorComponent: MenuError,
});

function MenuError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-xl">
      <EmptyState
        icon={Soup}
        title="The menu didn't load"
        description="Something went wrong while loading this menu."
        action={
          <Button
            className="rounded-full"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
          >
            Try again
          </Button>
        }
      />
    </div>
  );
}

function RestaurantPage() {
  const { restaurant } = Route.useLoaderData();
  const { data: menu } = useSuspenseQuery(menuQuery(restaurant.id));
  const { addDish } = useCart();
  const [vegOnly, setVegOnly] = useState(false);

  const dishes = vegOnly ? menu.filter((d) => d.veg_type === "veg") : menu;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <Button asChild variant="ghost" className="mb-3 rounded-full px-3">
        <Link to="/discover">
          <ArrowLeft className="size-4" aria-hidden="true" />
          All restaurants
        </Link>
      </Button>

      <header className="mb-6 rounded-3xl bg-gradient-charcoal px-6 py-8 text-primary-foreground shadow-soft sm:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary-glow">
          {restaurant.cuisine} · {"₹".repeat(restaurant.price_band)}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{restaurant.name}</h1>
        <p className="mt-2 max-w-2xl text-sm opacity-80">{restaurant.description}</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <span className="flex items-center gap-1.5">
            <Star className="size-4 fill-primary-glow text-primary-glow" aria-hidden="true" />
            {restaurant.rating.toFixed(1)}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4" aria-hidden="true" />
            {restaurant.city}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden="true" />
            {restaurant.open_hours} · {restaurant.is_open ? "Open now" : "Closed"}
          </span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold">Menu · {dishes.length} dishes</h2>
            <div className="flex shrink-0 items-center gap-2">
              <Switch id="veg-only" checked={vegOnly} onCheckedChange={setVegOnly} />
              <Label htmlFor="veg-only">Vegetarian only</Label>
            </div>
          </div>
          {dishes.length === 0 ? (
            <EmptyState icon={Soup} title="No dishes to show" description="Nothing on this menu matches the filter." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {dishes.map((d) => (
                <DishCard
                  key={d.id}
                  dish={d}
                  onAdd={() => {
                    addDish(d, restaurant.name);
                    toast.success(`${d.name} added to cart`);
                  }}
                />
              ))}
            </div>
          )}
        </section>
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <CartSummary />
        </aside>
      </div>
    </div>
  );
}
