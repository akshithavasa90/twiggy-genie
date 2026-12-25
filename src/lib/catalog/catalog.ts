import intentsJson from "@/data/intents.json";
import restaurantsJson from "@/data/restaurants.json";

import type { Category, Intent, Restaurant } from "./types";

/**
 * Client-safe catalog access: restaurants and intent prompts (small files).
 * Dishes are large and are read on the server only, see dishes.functions.ts.
 * When the Commerce API exists, swap these internals for API calls.
 */
export const restaurants: Restaurant[] = restaurantsJson;
const intents: Intent[] = intentsJson;

export function getRestaurant(id: string): Restaurant | undefined {
  return restaurants.find((r) => r.id === id);
}

export function getCities(list: Restaurant[] = restaurants): string[] {
  return [...new Set(list.map((r) => r.city))].sort((a, b) => a.localeCompare(b));
}

export function getCategories(list: Restaurant[] = restaurants): Category[] {
  const counts = new Map<string, number>();
  for (const r of list) counts.set(r.cuisine, (counts.get(r.cuisine) ?? 0) + 1);
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function filterRestaurants(
  list: Restaurant[],
  options: { query?: string; city?: string | null; cuisine?: string | null },
): Restaurant[] {
  const q = options.query?.trim().toLowerCase() ?? "";
  return list.filter((r) => {
    if (options.city && r.city !== options.city) return false;
    if (options.cuisine && r.cuisine !== options.cuisine) return false;
    if (!q) return true;
    return r.name.toLowerCase().includes(q) || r.cuisine.toLowerCase().includes(q);
  });
}

/** Highest rated first; ties keep dataset order. */
export function topRatedRestaurants(list: Restaurant[], limit: number): Restaurant[] {
  return [...list].sort((a, b) => b.rating - a.rating).slice(0, limit);
}

/** Prompt suggestions taken from intents.json, optionally for one city. */
export function getPromptSuggestions(limit: number): string[] {
  return [...new Set(intents.map((i) => i.text))].slice(0, limit);
}
