import { queryOptions } from "@tanstack/react-query";

import { getRestaurantMenu, getTopRatedDishes } from "./dishes.functions";

export const menuQuery = (restaurantId: string) =>
  queryOptions({
    queryKey: ["menu", restaurantId],
    queryFn: () => getRestaurantMenu({ data: { restaurantId } }),
    staleTime: Infinity,
  });

export const topDishesQuery = (city: string | null) =>
  queryOptions({
    queryKey: ["top-dishes", city],
    queryFn: () => getTopRatedDishes({ data: { city } }),
    staleTime: Infinity,
  });
