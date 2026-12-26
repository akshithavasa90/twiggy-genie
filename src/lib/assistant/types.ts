import type { DishWithRestaurant } from "@/lib/catalog/types";

/** Shapes the chat UI renders. The real assistant backend will produce these. */
export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  /** "notice" marks a system status line, not an AI answer. */
  kind?: "notice";
  recommendations?: DishWithRestaurant[];
}

export interface ToolActivity {
  id: string;
  tool: string;
  status: "running" | "done" | "error";
  summary?: string;
}
