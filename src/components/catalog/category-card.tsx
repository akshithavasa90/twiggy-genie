import { Link } from "@tanstack/react-router";

import type { Category } from "@/lib/catalog/types";

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      to="/discover"
      search={{ q: category.name }}
      className="flex flex-col gap-1 rounded-2xl border border-border bg-card px-4 py-4 shadow-soft transition-colors hover:border-primary hover:bg-accent"
    >
      <span className="truncate font-display text-base font-semibold text-foreground">{category.name}</span>
      <span className="text-xs text-muted-foreground">
        {category.count} {category.count === 1 ? "restaurant" : "restaurants"}
      </span>
    </Link>
  );
}
