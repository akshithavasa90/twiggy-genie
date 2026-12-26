import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { menuForRestaurant, topRatedDishes } from "./dishes.server";

export const getRestaurantMenu = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ restaurantId: z.string().min(1).max(20) }).parse(d))
  .handler(async ({ data }) => menuForRestaurant(data.restaurantId));

export const getTopRatedDishes = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ city: z.string().max(60).nullable() }).parse(d))
  .handler(async ({ data }) => topRatedDishes(data.city, 6));
