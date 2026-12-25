import { Link } from "@tanstack/react-router";
import { MapPin, ShoppingBag } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useCart } from "@/lib/cart/cart-context";
import { getCities } from "@/lib/catalog/catalog";
import { useCity } from "@/lib/city-context";

const ALL = "all";

export function AppHeader() {
  const cities = getCities();
  const { city, setCity } = useCity();
  const { totals } = useCart();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border bg-background/90 px-3 backdrop-blur-sm sm:gap-3 sm:px-6">
      <SidebarTrigger className="shrink-0" />

      <Select
        value={city ?? ALL}
        onValueChange={(v) => setCity(v === ALL ? null : v)}
      >
        <SelectTrigger aria-label="Current city" className="h-10 w-40 rounded-full bg-card sm:w-52">
          <span className="flex min-w-0 items-center gap-2">
            <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate">
              <SelectValue />
            </span>
          </span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All cities</SelectItem>
          {cities.map((c) => (
            <SelectItem key={c} value={c}>
              {c}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <Button asChild variant="ghost" size="icon" className="relative rounded-full">
          <Link to="/cart" aria-label={`My Cart, ${totals.itemCount} items`}>
            <ShoppingBag className="size-5" />
            {totals.itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {totals.itemCount}
              </span>
            )}
          </Link>
        </Button>
        <Link
          to="/profile"
          className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-1 shadow-soft transition-colors hover:bg-accent sm:pr-3"
        >
          <Avatar className="size-8">
            <AvatarFallback className="bg-accent text-sm font-semibold text-accent-foreground">G</AvatarFallback>
          </Avatar>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-sm font-semibold text-foreground">Guest</span>
            <span className="block text-xs text-muted-foreground">Not signed in</span>
          </span>
        </Link>
      </div>
    </header>
  );
}
