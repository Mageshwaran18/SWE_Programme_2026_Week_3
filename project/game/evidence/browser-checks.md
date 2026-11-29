# P3 real-browser checks (not covered by the fixed suite)

**Observed column: fill in yourself from a real browser session** (date + browser). Nothing below has
been observed in a browser yet; the automated tests do not cover the DOM.

Start a mode from `labs/w3-10`: `python lab.py serve --candidate project/game --mode <mode>`, open
http://127.0.0.1:4310, Ctrl+C to stop.

| Check | Steps | Expected | Observed (date, browser) |
|---|---|---|---|
| Loading | `MODE=timeout`; click Hint | "Loading advice..." and Hint disabled; move buttons still work | |
| Unavailable server | Load page, stop the server (Ctrl+C), click Hint, then East | "Advice unavailable; keep playing."; East still moves | |
| Stale state | `MODE=timeout`; click Hint, then move or Reset before it returns | "State changed while waiting; request fresh advice."; old advice not shown | |
| Advice does not move | Note moves remaining; click Hint | Same moves remaining, position, score, collected | |
| Your visible change | `MODE=success`. At start, read the line under the move message; click Hint; then click East | Start: "Allowed moves: east, south. Blocked: north (edge), west (edge)." After Hint: "East is permitted: (1,0) is on the board and not a wall. It costs 1 move (5 left)." After East: allowed line becomes "Allowed moves: east, west. Blocked: north (edge), south (wall)." and the old advice + explanation are cleared | |
| Visible change, illegal advice | `MODE=validation`; at start click Hint | Advice shows fallback east (source: fallback); explanation says east is permitted, never north | |

Optional automation: an example Playwright 1.61.0 spec is provided to facilitators; it is not required.
