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
import { useCart } from "@/lib/cart/cart-context";
import { getPromptSuggestions } from "@/lib/catalog/catalog";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Food Ordering Chat — Twiggy Genie" },
      { name: "description", content: "Describe what you want to eat and order through the Twiggy Genie chat." },
      { property: "og:title", content: "AI Food Ordering Chat — Twiggy Genie" },
      { property: "og:description", content: "Describe what you want to eat and order through the Twiggy Genie chat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

const NOT_CONNECTED =
  "The Twiggy Genie assistant isn't connected yet, so this message wasn't sent anywhere and no order was placed.";

const suggestions = getPromptSuggestions(4);

function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const { addDish } = useCart();
  // Filled by the assistant backend once it exists; the UI never invents tool calls.
  const activity: ToolActivity[] = [];

  const send = (e?: FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { id: `m${prev.length}`, role: "user", text },
      { id: `m${prev.length + 1}`, role: "assistant", kind: "notice", text: NOT_CONNECTED },
    ]);
    setDraft("");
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
            <h1 className="text-lg font-bold leading-tight">AI Food Ordering Chat</h1>
            <p className="truncate text-xs text-muted-foreground">Assistant not connected yet</p>
          </div>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto bg-background/50 px-4 py-5 sm:px-6" aria-live="polite">
          {messages.length === 0 ? (
            <div className="mx-auto flex h-full max-w-lg flex-col items-center justify-center gap-3 text-center">
              <BrandMark className="size-14" />
              <h2 className="text-2xl font-bold">Tell Genie what you feel like eating</h2>
              <p className="text-sm text-muted-foreground">
                Mention your budget, diet, allergies and how soon you want it. Pick a prompt below to start.
              </p>
            </div>
          ) : (
            messages.map((m) => <MessageBubble key={m.id} message={m} onAddDish={(d) => addDish(d, d.restaurant_name)} />)
          )}
        </div>

        <div className="border-t border-border bg-card px-4 py-4 sm:px-6">
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Suggested prompts">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setDraft(s)}
                className="max-w-64 shrink-0 truncate rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:bg-accent"
                title={s}
              >
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={send} className="flex items-end gap-2">
            <label htmlFor="chat-input" className="sr-only">
              Message
            </label>
            <Textarea
              id="chat-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder="Order something spicy under ₹300…"
              className="max-h-32 min-h-11 resize-none rounded-2xl bg-background"
            />
            <Button type="submit" size="icon" className="size-11 shrink-0 rounded-full" aria-label="Send" disabled={!draft.trim()}>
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
