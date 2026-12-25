import { createFileRoute } from "@tanstack/react-router";
import { Search, Store } from "lucide-react";
import { useState } from "react";

import { RestaurantCard } from "@/components/catalog/restaurant-card";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/section-header";
import { Input } from "@/components/ui/input";
import { filterRestaurants, getCategories, restaurants } from "@/lib/catalog/catalog";
import { useCity } from "@/lib/city-context";

export const Route = createFileRoute("/discover")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = search["q"];
    return typeof q === "string" && q ? { q } : {};
  },
  head: () => ({
    meta: [
      { title: "Discover Restaurants — Twiggy Genie" },
      { name: "description", content: "Search and filter restaurants by city and cuisine on Twiggy Genie." },
      { property: "og:title", content: "Discover Restaurants — Twiggy Genie" },
      { property: "og:description", content: "Search and filter restaurants by city and cuisine on Twiggy Genie." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscoverPage,
});

function DiscoverPage() {
  const { q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { city } = useCity();
  const [cuisine, setCuisine] = useState<string | null>(null);

  const inCity = filterRestaurants(restaurants, { city });
  const categories = getCategories(inCity);
  const results = filterRestaurants(inCity, { ...(q ? { query: q } : {}), cuisine });

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent"}`;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <PageHeader
        title="Discover Restaurants"
        description={`${results.length} ${results.length === 1 ? "restaurant" : "restaurants"}${city ? ` in ${city}` : " across all cities"}.`}
      />

      <div className="mb-4 flex items-center gap-2 rounded-full border border-border bg-card px-4 shadow-soft">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <label htmlFor="discover-search" className="sr-only">
          Search restaurants
        </label>
        <Input
          id="discover-search"
          value={q ?? ""}
          onChange={(e) => {
            const value = e.target.value;
            void navigate({ to: ".", search: value ? { q: value } : {}, replace: true });
          }}
          placeholder="Search restaurants or cuisines"
          className="h-11 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        />
      </div>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by cuisine">
        <button type="button" className={chip(cuisine === null)} aria-pressed={cuisine === null} onClick={() => setCuisine(null)}>
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.name}
            type="button"
            className={chip(cuisine === c.name)}
            aria-pressed={cuisine === c.name}
            onClick={() => setCuisine(c.name)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <EmptyState icon={Store} title="No restaurants match" description="Try a different search, cuisine or city." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      )}
    </div>
  );
}
