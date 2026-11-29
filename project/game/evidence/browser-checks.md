# P3 real-browser checks (not covered by the fixed suite)

These checks were observed by me in a real browser session. The automated tests do not cover the DOM.

- **Date observed:** 2026-11-29
- **Browser (name + version):** Microsoft Edge _version: fill in from edge://settings/help_
- **URL:** http://127.0.0.1:4310

Start a mode from `labs/w3-10`: `python lab.py serve --candidate project/game --mode <mode>`, open
http://127.0.0.1:4310, Ctrl+C to stop.

| Check | Steps | Expected | Observed | Result |
|---|---|---|---|---|
| Loading | `MODE=timeout`; click Hint | "Loading advice..." and Hint disabled; move buttons still work | "Loading advice..." appeared. Hint was disabled while waiting, but East still worked. | Pass |
| Unavailable server | Load page, stop the server (Ctrl+C), click Hint, then East | "Advice unavailable; keep playing."; East still moves | "Advice unavailable; keep playing." appeared. East still moved the player and moves changed 6 → 5. | Pass |
| Stale state (move while waiting) | `MODE=timeout`; click Hint, then East before it returns | "State changed while waiting; request fresh advice."; old advice not shown | After Hint → East, the old advice was discarded and "State changed while waiting; request fresh advice." appeared. | Pass |
| Stale state (Reset while waiting) | `MODE=timeout`; click Hint, then Reset before it returns | Outdated advice never shown after a reset | After Hint → Reset, outdated advice did not appear. The same fresh-advice message appeared. | Pass |
| Advice does not move | Note moves remaining; click Hint | Same moves remaining, position, score, collected | State remained at (0,0), 6 moves, score 0, collected []. | Pass |
| Your visible change | `MODE=success`. At start, read the line under the move message; click Hint; then click East | Start: "Allowed moves: east, south. Blocked: north (edge), west (edge)." After Hint: "East is permitted: (1,0) is on the board and not a wall. It costs 1 move (5 left)." After East: allowed line becomes "Allowed moves: east, west. Blocked: north (edge), south (wall)." and the old advice + explanation are cleared | Allowed moves and explanation displayed correctly. | Pass |
| Visible change, illegal advice | `MODE=validation`; at start click Hint | Advice shows fallback east (source: fallback); explanation says east is permitted, never north | Fallback was East, and the explanation correctly described East, not North. | Pass |

Optional automation: an example Playwright 1.61.0 spec is provided to facilitators; it is not required.
