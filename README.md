# ⚰️ Crypt Check-in

An offline event check-in desk where every guest **rises from a coffin**.

Built for Kiroween 2026 (Costume Contest). Spooky on the outside, fast at the door.

![Crypt Check-in](docs/screenshots/01-desk.png)

![A guest rising from the coffin](docs/screenshots/02-rising-from-coffin.png)

**Live:** https://crypt-checkin.vercel.app

## Who it is for

Volunteers and organizers of meetups, workshops and hack nights. You have a queue, a phone or laptop, and no time for accounts or Wi-Fi problems.

## What it does

1. Import a guest CSV (`name,email,ticket`) or load 30 demo guests.
2. Type a name. Press `/` to jump to search, Enter to raise the only match.
3. The coffin lid opens, a ghost rises, the guest is marked **risen** with the time. Undo is one click.
4. The counter and graveyard show who has risen and who is still buried.
5. Funny ghost errors always say what to do next.
6. Export `attendance.csv`.

Everything stays in your browser (`localStorage`). No backend, no API keys. Animations switch off with `prefers-reduced-motion`.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (CSV parsing, check-in state)
npm run build
```

## How Kiro was used

- **Specs:** `.kiro/specs/crypt-checkin/` holds `requirements.md` (EARS), `design.md` and `tasks.md`. The code and tests follow the requirement numbers.
- **Steering:** `.kiro/steering/product.md`, `tech.md`, `style.md`. The style file holds the "scare me, then make it easy" UI rules.
- **Hooks:** `.kiro/hooks/typecheck-and-test-on-save.kiro.hook` runs typecheck and tests when source files are saved.
- **MCP:** `mcp/server.mjs` is a small stdio MCP server. Tools: `who_is_still_buried` and `attendance_summary`. They read the exported `attendance.csv`. Config: `.kiro/settings/mcp.json` (same content as `mcp/mcp.example.json`).

Try the MCP server: export `attendance.csv` from the app, put it in the repo root, then ask Kiro "who is still buried?".

## License

MIT
