import type { Dish, DishWithRestaurant, Restaurant } from "./types";

async function loadDishes(): Promise<Dish[]> {
  const mod = await import("@/data/dishes.json");
  return mod.default as Dish[];
}

async function loadRestaurants(): Promise<Restaurant[]> {
  const mod = await import("@/data/restaurants.json");
  return mod.default;
}

export async function menuForRestaurant(restaurantId: string): Promise<Dish[]> {
  const dishes = await loadDishes();
  return dishes.filter((d) => d.restaurant_id === restaurantId);
}

/** Top rated dishes from restaurants that are open, optionally limited to one city. */
export async function topRatedDishes(city: string | null, limit: number): Promise<DishWithRestaurant[]> {
  const [dishes, restaurants] = await Promise.all([loadDishes(), loadRestaurants()]);
  const open = new Map<string, Restaurant>();
  for (const r of restaurants) {
    if (r.is_open && (!city || r.city === city)) open.set(r.id, r);
  }
  const picked: DishWithRestaurant[] = [];
  for (const d of dishes) {
    const r = open.get(d.restaurant_id);
    if (r) picked.push({ ...d, restaurant_name: r.name });
  }
  return picked.sort((a, b) => b.rating - a.rating).slice(0, limit);
}
