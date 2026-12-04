# Handover: Crypt Check-in

## Links
- GitHub (public, MIT): https://github.com/Jolycky/crypt-checkin
- Live (Vercel production): https://crypt-checkin.vercel.app
- Local folder: `/Users/josebagus/.kiro/crew/workspace/crypt-checkin`

## What it is
Offline event check-in desk. Each guest who checks in "rises from a coffin". Guest list and state live in the browser (`localStorage`). No backend, no keys. Kiroween 2026, Costume Contest.

## Demo click path for the video (about 60 to 90 seconds)
Use a fresh browser tab (or clear site data) so the crypt starts empty.
1. Open https://crypt-checkin.vercel.app. The empty crypt (coffin, "The crypt is empty.") shows. Say who it is for: event volunteers at a door.
2. Click **Load demo guests**. Counter shows 0 risen, 30 still buried. Message: "30 guests dug up."
3. Press `/` (jumps to search). Type `dracu`. One card remains.
4. Press **Enter**. Full-screen coffin lid opens and a ghost rises (about 2 seconds). Counter goes to 1 risen. Green message "Dracula Vlad has risen!".
5. Click **Raise** on two or three other guests (e.g. Morticia Addams, Frankie Stein). The graveyard at the bottom turns tombstones into ghosts. Progress bar fills.
6. Funny error 1, already checked in: type `dracu`, press Enter. Orange message: "Dracula Vlad already rose at HH:MM. ... press Undo on their card."
7. Funny error 2, unknown name: type `zzz`, press Enter. Red message: 'Nobody named "zzz" is buried here. Check the spelling, try just the first name...'
8. Clear the search. Click **Undo** on one risen guest to show undo. The counter drops by 1.
9. Click **Export attendance CSV**. File `attendance.csv` downloads.
10. (Kiro part) Show in the repo: `.kiro/specs/crypt-checkin/` (requirements, design, tasks), `.kiro/steering/`, `.kiro/hooks/`, and `mcp/server.mjs`. Optional: in a terminal, run `ATTENDANCE_CSV=attendance.csv node mcp/server.mjs` and send a `tools/call` for `who_is_still_buried`, or ask Kiro "who is still buried?" after pointing the MCP config at the server.
11. Optional bad CSV: click **Import CSV** and pick a file with no `name` column. Red message: "These bones have no "name" column."

Note: the demo data persists in the browser. To restart, clear site data for the page.

## Kiro files in the repo
- `.kiro/specs/crypt-checkin/requirements.md` (EARS)
- `.kiro/specs/crypt-checkin/design.md`
- `.kiro/specs/crypt-checkin/tasks.md` (all ticked)
- `.kiro/steering/product.md`
- `.kiro/steering/tech.md`
- `.kiro/steering/style.md` (spooky-but-clear UI rules)
- `.kiro/hooks/typecheck-and-test-on-save.kiro.hook`
- `mcp/server.mjs` (stdio MCP, tools `who_is_still_buried`, `attendance_summary`)
- `mcp/mcp.example.json` (the MCP config)
- Tests: `src/lib.test.ts` (7 Vitest tests, CSV parsing and check-in state)

## Screenshots (1280x800 viewport, retina 2560x1600 PNG)
- `/Users/josebagus/.kiro/crew/workspace/crypt-checkin/docs/screenshots/00-empty-crypt.png`
- `/Users/josebagus/.kiro/crew/workspace/crypt-checkin/docs/screenshots/01-desk.png`
- `/Users/josebagus/.kiro/crew/workspace/crypt-checkin/docs/screenshots/02-rising-from-coffin.png`

## Run locally
```bash
cd /Users/josebagus/.kiro/crew/workspace/crypt-checkin
npm install
npm run dev      # http://localhost:5173
npm test         # 7 tests
npm run build
```

## Not done / caveats
- **Merge PR #1 first:** https://github.com/Jolycky/crypt-checkin/pull/1 . It adds the screenshots, the README live link and this file. The sandbox blocks pushes to `main`, so `main` has the app, `.kiro` files and tests, but not these docs yet. Jose: open the PR and click Merge, or run `gh pr merge 1 --merge -R Jolycky/crypt-checkin`.
- `.kiro/settings/mcp.json` is NOT in the repo. The Kiro Crew sandbox blocks writing that path. Same content is in `mcp/mcp.example.json`. Fix before submit if the judges should see it at that path: `mkdir -p .kiro/settings && cp mcp/mcp.example.json .kiro/settings/mcp.json && git add .kiro/settings/mcp.json && git commit -m "Add Kiro MCP settings" && git push`.
- Vercel is not linked to GitHub (the Vercel account has no GitHub app connected). The live site was deployed inline from the same source, so pushes to GitHub do not auto-deploy.
- The live deploy skips the test file and `tsconfig.json` (build runs `vite build` only). The repo build runs `tsc` first and passes locally.
- Not tested on a real phone. Layout has a 520px breakpoint and 44px tap targets.
- The MCP server was checked with one manual JSON-RPC call, not inside Kiro IDE.
- No sound, no QR scanning, no multi-device sync (out of scope).
