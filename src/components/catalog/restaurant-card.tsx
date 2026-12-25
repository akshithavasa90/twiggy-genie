import { Link } from "@tanstack/react-router";
import { Clock, MapPin, Star, Store } from "lucide-react";

import type { Restaurant } from "@/lib/catalog/types";

export function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  return (
    <Link
      to="/restaurants/$restaurantId"
      params={{ restaurantId: restaurant.id }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="relative flex h-24 items-center justify-center bg-accent text-primary/50">
        <Store className="size-9" aria-hidden="true" />
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-xs font-semibold text-foreground shadow-soft">
          <Star className="size-3.5 fill-primary text-primary" aria-hidden="true" />
          {restaurant.rating.toFixed(1)}
        </span>
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ${restaurant.is_open ? "bg-card text-foreground" : "bg-foreground text-background"}`}
        >
          {restaurant.is_open ? "Open" : "Closed"}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="truncate text-base font-semibold text-foreground">{restaurant.name}</h3>
        <p className="truncate text-sm text-muted-foreground">
          {restaurant.cuisine} · {"₹".repeat(restaurant.price_band)}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden="true" />
            {restaurant.city}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {restaurant.open_hours}
          </span>
        </div>
      </div>
    </Link>
  );
}
