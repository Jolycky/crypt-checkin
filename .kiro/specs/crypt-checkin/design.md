# Design

## Architecture
Single page React app, no backend.

| Part | File | Job |
|---|---|---|
| Logic | `src/lib.ts` | CSV parse, check-in, undo, stats, search, export. Pure functions. |
| Tests | `src/lib.test.ts` | Vitest for R1, R2, R3, R5. |
| UI | `src/App.tsx` | Counter, messages, tools, search list, graveyard, rise overlay. |
| Look | `src/styles.css` | Dark crypt theme, coffin animation, reduced motion. |
| Agent | `mcp/server.mjs` | stdio MCP, tools `who_is_still_buried`, `attendance_summary`. |

## Data
`Guest { id, name, email, ticket, risenAt | null }`. Stored as JSON in `localStorage` key `crypt-checkin:guests:v1`.

## Flow
import CSV -> search -> Enter or Raise -> `checkIn()` -> overlay (2.2s) -> counter and graveyard update -> export CSV -> MCP reads CSV.

## Ghost messages
Each message has a title (the joke) and text (the next step). Kinds: ok (green), warn (orange), error (red).

## Coffin animation
SVG with three parts: ghost, coffin body, lid. On open, the lid rotates away, then the ghost translates up and fades in. Reduced motion jumps to the end state.

## Decisions
- No dependency for CSV: the format is simple, and quoted commas are handled by `splitLine`.
- MCP server written without the SDK to keep the repo install light.
- Ids come from row index plus name, so duplicate names stay separate.
