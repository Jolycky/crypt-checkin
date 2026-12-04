# Tech

- Vite + React 18 + TypeScript (strict). No backend, no API keys, no `.env` needed.
- State lives in `localStorage` under `crypt-checkin:guests:v1`.
- Pure logic (CSV parsing, check-in, stats, search, export) lives in `src/lib.ts` and is unit tested with Vitest in `src/lib.test.ts`. UI code must not duplicate it.
- No runtime dependencies beyond React. System fonts only. No copyrighted music, fonts or logos.
- The MCP server in `mcp/server.mjs` is dependency free (stdio JSON-RPC). Keep it that way.
- Before finishing a change: `npm run typecheck && npm test && npm run build`.
