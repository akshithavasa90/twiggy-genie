
import { createFileRoute } from "@tanstack/react-router";
import { SendHorizontal } from "lucide-react";
import { useState, type FormEvent } from "react";

import { BrandMark } from "@/components/brand-logo";
import { CartSummary } from "@/components/cart/cart-summary";
import { MessageBubble } from "@/components/chat/message-bubble";
import { ToolActivityPanel } from "@/components/chat/tool-activity-panel";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ChatMessage, ToolActivity } from "@/lib/assistant/types";
import type { DishWithRestaurant, Restaurant } from "@/lib/catalog/types";
import { useCart } from "@/lib/cart/cart-context";
import { getPromptSuggestions } from "@/lib/catalog/catalog";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Food Ordering Chat — Twiggy Genie" },
      {
        name: "description",
        content: "Describe what you want to eat and order through Twiggy Genie.",
      },
    ],
  }),
  component: ChatPage,
});

const API_URL = "http://https://twiggy-genie-7py9.onrender.com";
const suggestions = getPromptSuggestions(4);

function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [token, setToken] = useState(() => {
    if (typeof window === "undefined") return "";
    return sessionStorage.getItem("twiggy_token") || "";
  });
  const [activity, setActivity] = useState<ToolActivity[]>([]);
  const [busy, setBusy] = useState(false);
  const { addDish } = useCart();

  const addActivity = (
    tool: string,
    status: ToolActivity["status"],
    summary: string,
  ) => {
    setActivity((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${Math.random()}`,
        tool,
        status,
        summary,
      },
    ].slice(-8));
  };

  const apiRequest = async (path: string, options: RequestInit = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token.trim()}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      const detail = data.detail;
      throw new Error(
        typeof detail === "string"
          ? detail
          : detail?.message || JSON.stringify(detail) || "Request failed",
      );
    }

    return data;
  };

  const addRecommendation = async (dish: DishWithRestaurant) => {
    if (!token.trim()) {
      setMessages((previous) => [
        ...previous,
        {
          id: `${Date.now()}`,
          role: "assistant",
          kind: "notice",
          text: "Please connect your evaluation token before adding dishes.",
        },
      ]);
      return;
    }

    try {
      addActivity("add_to_cart", "running", `Adding ${dish.name}`);

      await apiRequest("/api/cart/items", {
        method: "POST",
        body: JSON.stringify({
          dish_id: dish.id,
          quantity: 1,
        }),
      });

      addDish(dish, dish.restaurant_name);

      addActivity(
        "add_to_cart",
        "done",
        `${dish.name} added successfully.`,
      );

      setMessages((previous) => [
        ...previous,
        {
          id: `${Date.now()}-added`,
          role: "assistant",
          text: `${dish.name} has been added to your cart.`,
        },
      ]);
    } catch (error) {
      addActivity(
        "add_to_cart",
        "error",
        error instanceof Error ? error.message : "Could not add dish.",
      );
    }
  };

  const send = async (event?: FormEvent) => {
    event?.preventDefault();

    const text = draft.trim();

    if (!text || busy) return;

    if (!token.trim()) {
      setMessages((previous) => [
        ...previous,
        { id: `${Date.now()}-user`, role: "user", text },
        {
          id: `${Date.now()}-notice`,
          role: "assistant",
          kind: "notice",
          text: "Please paste your evaluation token above before starting. You can generate one using the backend token endpoint.",
        },
      ]);
      setDraft("");
      return;
    }

    setDraft("");
    setBusy(true);

    setMessages((previous) => [
      ...previous,
      { id: `${Date.now()}-user`, role: "user", text },
    ]);

    try {
      addActivity("get_profile", "running", "Checking your food preferences.");

      const profile = await apiRequest("/api/me");

      addActivity(
        "get_profile",
        "done",
        `Diet: ${profile.diet}; city: ${profile.city}; budget: ₹${profile.budget}.`,
      );

      addActivity(
        "search_restaurants",
        "running",
        `Searching restaurants in ${profile.city}.`,
      );

      const searchParams = new URLSearchParams({
        city: profile.city,
      });

      const searchResult = await fetch(
        `${API_URL}/api/restaurants?${searchParams.toString()}`,
      ).then(async (response) => {
        if (!response.ok) throw new Error("Restaurant search failed.");
        return response.json();
      });

      const restaurants: Restaurant[] = searchResult.restaurants || [];

      const openRestaurants = restaurants.filter(
        (restaurant) => restaurant.is_open,
      );

      addActivity(
        "search_restaurants",
        "done",
        `Found ${restaurants.length} restaurants; ${openRestaurants.length} are open.`,
      );

      if (openRestaurants.length === 0) {
        setMessages((previous) => [
          ...previous,
          {
            id: `${Date.now()}-assistant`,
            role: "assistant",
            text: `I couldn't find an open restaurant in ${profile.city}. Please try again later.`,
          },
        ]);
        return;
      }

      const menuResults: DishWithRestaurant[] = [];

      for (const restaurant of openRestaurants.slice(0, 5)) {
        addActivity(
          "get_menu",
          "running",
          `Checking the menu at ${restaurant.name}.`,
        );

        const menuData = await apiRequest(
          `/api/restaurants/${encodeURIComponent(restaurant.id)}/menu`,
        );

        const dishes = menuData.menu || [];

        for (const dish of dishes) {
          menuResults.push({
            ...dish,
            restaurant_name: restaurant.name,
          });
        }

        addActivity(
          "get_menu",
          "done",
          `Retrieved ${dishes.length} profile-filtered dishes from ${restaurant.name}.`,
        );
      }

      const lowerText = text.toLowerCase();

      let recommendations = menuResults.filter(
        (dish) => dish.price <= profile.budget,
      );

      if (
        lowerText.includes("spicy") ||
        lowerText.includes("hot")
      ) {
        recommendations = recommendations.filter(
          (dish) => dish.spice_level >= 3,
        );
      }

      if (
        lowerText.includes("mild") ||
        lowerText.includes("less spicy")
      ) {
        recommendations = recommendations.filter(
          (dish) => dish.spice_level <= 2,
        );
      }

      const words = lowerText
        .replace(/[^\w\s]/g, "")
        .split(/\s+/)
        .filter((word) => word.length > 3);

      const matching = recommendations.filter((dish) =>
        words.some((word) => dish.name.toLowerCase().includes(word)),
      );

      if (matching.length > 0) {
        recommendations = matching;
      }

      recommendations = recommendations
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 6);

      if (recommendations.length === 0) {
        setMessages((previous) => [
          ...previous,
          {
            id: `${Date.now()}-assistant`,
            role: "assistant",
            text: "I couldn't find suitable dishes within your budget in the restaurants I checked. Try increasing your budget or changing your preferences.",
          },
        ]);
        return;
      }

      setMessages((previous) => [
        ...previous,
        {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          text: `I found ${recommendations.length} suitable dishes in ${profile.city}. Your diet and allergen preferences were applied by the backend. Here are my recommendations. Choose a dish to add it to your cart.`,
          recommendations,
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          id: `${Date.now()}-error`,
          role: "assistant",
          kind: "notice",
          text:
            error instanceof Error
              ? error.message
              : "Something went wrong while contacting Twiggy Genie.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section
        aria-label="Chat with Twiggy Genie"
        className="flex min-h-[32rem] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft lg:h-[calc(100dvh-7rem)]"
      >
        <header className="flex items-center gap-3 border-b border-border px-5 py-4">
          <BrandMark />
          <div className="min-w-0">
            <h1 className="text-lg font-bold leading-tight">
              AI Food Ordering Chat
            </h1>
            <p className="truncate text-xs text-muted-foreground">
              Connected to Twiggy Genie Commerce API
            </p>
          </div>
        </header>

        <div
          className="flex-1 space-y-4 overflow-y-auto bg-background/50 px-4 py-5 sm:px-6"
          aria-live="polite"
        >
          {messages.length === 0 ? (
            <div className="mx-auto flex h-full max-w-lg flex-col items-center justify-center gap-3 text-center">
              <BrandMark className="size-14" />
              <h2 className="text-2xl font-bold">
                Tell Genie what you feel like eating
              </h2>
              <p className="text-sm text-muted-foreground">
                Your profile preferences and allergens are checked by the
                backend before dishes are recommended.
              </p>
            </div>
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onAddDish={addRecommendation}
              />
            ))
          )}

          {busy && (
            <p className="text-sm text-muted-foreground" role="status">
              Genie is checking restaurants and menus...
            </p>
          )}
        </div>

        <div className="border-t border-border bg-card px-4 py-4 sm:px-6">
          <label
            htmlFor="evaluation-token"
            className="mb-2 block text-xs font-medium text-muted-foreground"
          >
            Evaluation bearer token
          </label>

          <input
            id="evaluation-token"
            type="password"
            value={token}
            onChange={(event) => {
              const value = event.target.value;
              setToken(value);
              sessionStorage.setItem("twiggy_token", value);
            }}
            placeholder="Paste your evaluation token here"
            autoComplete="off"
            className="mb-4 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
          />

          <div
            className="mb-3 flex gap-2 overflow-x-auto pb-1"
            role="group"
            aria-label="Suggested prompts"
          >
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setDraft(suggestion)}
                className="max-w-64 shrink-0 truncate rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-accent"
                title={suggestion}
              >
                {suggestion}
              </button>
            ))}
          </div>

          <form
            onSubmit={send}
            className="flex items-end gap-2"
          >
            <label htmlFor="chat-input" className="sr-only">
              Message
            </label>

            <Textarea
              id="chat-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send();
                }
              }}
              rows={1}
              placeholder="Order something spicy under ₹300..."
              className="max-h-32 min-h-11 resize-none rounded-2xl bg-background"
            />

            <Button
              type="submit"
              size="icon"
              className="size-11 shrink-0 rounded-full"
              aria-label="Send"
              disabled={!draft.trim() || busy}
            >
              <SendHorizontal className="size-5" />
            </Button>
          </form>
        </div>
      </section>

      <aside className="flex flex-col gap-4">
        <CartSummary />
        <ToolActivityPanel activity={activity} />
      </aside>
    </div>
  );
}
