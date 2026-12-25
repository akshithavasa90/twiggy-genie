import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Search, Sparkles, Store, Soup } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import welcomeImage from "@/assets/welcome.jpg.asset.json";
import { CategoryCard } from "@/components/catalog/category-card";
import { DishCard } from "@/components/catalog/dish-card";
import { RestaurantCard } from "@/components/catalog/restaurant-card";
import { EmptyState } from "@/components/empty-state";
import { SectionHeader } from "@/components/section-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/lib/cart/cart-context";
import { filterRestaurants, getCategories, restaurants, topRatedRestaurants } from "@/lib/catalog/catalog";
import { topDishesQuery } from "@/lib/catalog/queries";
import { useCity } from "@/lib/city-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Twiggy Genie — Order food by chatting" },
      { name: "description", content: "Browse restaurants and dishes on Twiggy Genie, the food ordering platform with a conversational assistant." },
      { property: "og:title", content: "Twiggy Genie — Order food by chatting" },
      { property: "og:description", content: "Browse restaurants and dishes on Twiggy Genie, the food ordering platform with a conversational assistant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const { city } = useCity();
  const { addDish } = useCart();

  const inCity = filterRestaurants(restaurants, { city });
  const popular = topRatedRestaurants(inCity, 4);
  const categories = getCategories(inCity);
  const topDishes = useQuery(topDishesQuery(city));

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    void navigate({ to: "/discover", search: q ? { q } : {} });
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-charcoal shadow-soft">
        <img
          src={welcomeImage.url}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover opacity-45 sm:opacity-60"
        />
        <div className="relative max-w-xl px-6 py-10 sm:px-10 sm:py-14">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary-glow">Welcome to Twiggy Genie</p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight text-primary-foreground sm:text-5xl">
            What are you craving{city ? ` in ${city}` : ""} today?
          </h1>
          <form onSubmit={onSearch} className="mt-6 flex gap-2 rounded-full bg-card p-1.5 shadow-lift">
            <label htmlFor="home-search" className="sr-only">
              Search restaurants
            </label>
            <div className="flex min-w-0 flex-1 items-center gap-2 pl-3">
              <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <Input
                id="home-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search restaurants or cuisines"
                className="h-10 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
              />
            </div>
            <Button type="submit" className="h-10 shrink-0 rounded-full px-5">
              Search
            </Button>
          </form>
          <Button asChild variant="secondary" className="mt-4 rounded-full">
            <Link to="/chat">
              <Sparkles className="size-4" aria-hidden="true" />
              Open the ordering chat
            </Link>
          </Button>
        </div>
      </section>

      <section>
        <SectionHeader title="Food categories" hint="Cuisines available on Twiggy Genie." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.map((c) => (
            <CategoryCard key={c.name} category={c} />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader
          title="Popular restaurants"
          hint={`Highest rated${city ? ` in ${city}` : ""}.`}
          action={
            <Button asChild variant="ghost" className="rounded-full text-primary">
              <Link to="/discover">See all</Link>
            </Button>
          }
        />
        {popular.length === 0 ? (
          <EmptyState icon={Store} title="No restaurants here yet" description="Try another city from the selector at the top." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((r) => (
              <RestaurantCard key={r.id} restaurant={r} />
            ))}
          </div>
        )}
      </section>

      <section>
        <SectionHeader title="Recommended dishes" hint="Top rated dishes from restaurants that are open." />
        {topDishes.isPending ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-40 rounded-2xl" />
            ))}
          </div>
        ) : topDishes.isError || topDishes.data.length === 0 ? (
          <EmptyState icon={Soup} title="No dishes to show" description="Dishes could not be loaded right now. Please try again." />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topDishes.data.map((d) => (
              <DishCard
                key={d.id}
                dish={d}
                restaurantName={d.restaurant_name}
                onAdd={() => {
                  addDish(d, d.restaurant_name);
                  toast.success(`${d.name} added to cart`);
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
