/**
 * Record shapes mirror the owner's dataset files in src/data exactly.
 * IDs (R001, D0001, ...) are the dataset's own and are never rewritten.
 */
export interface Restaurant {
  id: string;
  name: string;
  city: string;
  cuisine: string;
  description: string;
  lat: number;
  lng: number;
  rating: number;
  open_hours: string;
  is_open: boolean;
  price_band: number;
}

export type VegType = "veg" | "nonveg" | "egg";

export interface Dish {
  id: string;
  restaurant_id: string;
  name: string;
  veg_type: VegType;
  jain_friendly: boolean;
  spice_level: number;
  allergens: string[];
  price: number;
  prep_minutes: number;
  rating: number;
}

/** A dish plus the name of the restaurant that serves it, for cards shown outside a menu. */
export interface DishWithRestaurant extends Dish {
  restaurant_name: string;
}

export interface Category {
  name: string;
  count: number;
}

export interface Intent {
  id: number;
  text: string;
}
