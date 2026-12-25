import { Info } from "lucide-react";

import { BrandMark } from "@/components/brand-logo";
import { DishCard } from "@/components/catalog/dish-card";
import type { ChatMessage } from "@/lib/assistant/types";
import type { DishWithRestaurant } from "@/lib/catalog/types";

export function MessageBubble({ message, onAddDish }: { message: ChatMessage; onAddDish: (dish: DishWithRestaurant) => void }) {
  if (message.kind === "notice") {
    return (
      <div role="status" className="flex items-start gap-2 rounded-2xl border border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <p>{message.text}</p>
      </div>
    );
  }

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground shadow-soft">
          {message.text}
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <BrandMark className="size-8" />
      <div className="min-w-0 max-w-[85%] space-y-3">
        <p className="whitespace-pre-wrap rounded-3xl rounded-tl-md border border-border bg-card px-4 py-2.5 text-sm text-foreground shadow-soft">
          {message.text}
        </p>
        {message.recommendations && message.recommendations.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2">
            {message.recommendations.map((dish) => (
              <DishCard key={dish.id} dish={dish} restaurantName={dish.restaurant_name} onAdd={() => onAddDish(dish)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
