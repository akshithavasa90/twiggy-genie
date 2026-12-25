# Twiggy Genie architecture

## Built (stage 1)
- React + TypeScript frontend (TanStack Start): `src/routes` pages, `src/components` reusable UI.
- Dataset in `src/data/*.json`, used unchanged. Original restaurant and dish IDs are preserved.
- `src/lib/catalog`: the only place that reads the dataset. `catalog.ts` (restaurants, intents, client-safe),
  `dishes.server.ts` + `dishes.functions.ts` (dishes, read on the server so the browser never downloads all 3,000).
- `src/lib/cart`: cart rules (`totals.ts`, tested) and an in-memory cart context.
- `src/lib/assistant/types.ts`: message and tool-activity shapes the chat UI renders.

## Not built yet
| Piece | Plan |
| --- | --- |
| Authentication | Real accounts; profile screen reads the signed-in user. |
| Database | Tables for restaurants, dishes, carts, orders, profiles; dataset loaded with original IDs. |
| Commerce API | Server functions/routes for catalog search, cart and orders, replacing the internals of `src/lib/catalog` and `src/lib/cart`. |
| Gemini assistant | Server-side chat endpoint that produces `ChatMessage` and `ToolActivity` for the chat screen. |
| MCP server | A separately deployable server built with the official MCP SDK, exposing Commerce API tools. Never simulated in frontend code. |

The UI must not claim any of these work until they are implemented and tested.
