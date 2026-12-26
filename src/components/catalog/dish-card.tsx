import { Clock, Flame, Plus, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Dish, VegType } from "@/lib/catalog/types";
import { formatRupees } from "@/lib/format";

const vegLabel: Record<VegType, string> = {
  veg: "Vegetarian",
  nonveg: "Non-vegetarian",
  egg: "Contains egg",
};

const vegTone: Record<VegType, string> = {
  veg: "border-chart-3 text-chart-3",
  nonveg: "border-destructive text-destructive",
  egg: "border-primary-glow text-primary-glow",
};

interface DishCardProps {
  dish: Dish;
  restaurantName?: string;
  onAdd?: () => void;
}

export function DishCard({ dish, restaurantName, onAdd }: DishCardProps) {
  return (
    <article className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-soft">
      <div className="flex items-start gap-2">
        <span
          className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-sm border ${vegTone[dish.veg_type]}`}
          title={vegLabel[dish.veg_type]}
        >
          <span className="size-2 rounded-full bg-current" />
          <span className="sr-only">{vegLabel[dish.veg_type]}</span>
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-foreground">{dish.name}</h3>
          {restaurantName && <p className="truncate text-xs text-muted-foreground">{restaurantName}</p>}
        </div>
        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-foreground">
          <Star className="size-3.5 fill-primary text-primary" aria-hidden="true" />
          {dish.rating.toFixed(1)}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="size-3.5" aria-hidden="true" />
          {dish.prep_minutes} min prep
        </span>
        <span className="flex items-center gap-1">
          <Flame className="size-3.5" aria-hidden="true" />
          Spice {dish.spice_level}/5
        </span>
        {dish.jain_friendly && <span>Jain friendly</span>}
      </div>

      <p className="text-xs text-muted-foreground">
        {dish.allergens.length > 0
          ? `Allergens: ${dish.allergens.map((a) => a.replace("_", " ")).join(", ")}`
          : "No listed allergens"}
      </p>

      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <span className="text-base font-bold text-foreground">{formatRupees(dish.price)}</span>
        {onAdd && (
          <Button
            size="sm"
            className="h-8 rounded-full px-3"
            onClick={onAdd}
            aria-label={`Add ${dish.name} to cart`}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add
          </Button>
        )}
      </div>
    </article>
  );
}
