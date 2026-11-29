# P3 evidence record (keep it short)

Pair / personal branch: ______  (synthetic identifiers only, e.g. p3-team-a)

Git is not installed on this machine, so there are no commits. The base is the unchanged supplied
`labs/w3-10/starter`; changes were identified by comparing file hashes with it (see review-record.md).

| Milestone | Commit | Command(s) run | Actual result | Observed / unverified |
|---|---|---|---|---|
| Baseline (`make test CANDIDATE=project/game`) | n/a (no git) | `Copy-Item -Recurse starter project/game`; `npm ci` in project/game; `python lab.py test --candidate project/game` | tests 29, pass 29, fail 0, "PASS supplied adapter checks" | Observed 2026-11-27 |
| Refactor: interface + normal/boundary tests | n/a | `npx tsc -p tsconfig.json`; `node --test tests/*.test.mjs` | `src/presentation.ts` added; 9 tests in `tests/presentation.test.mjs` pass | Observed |
| Hint integrated (state unchanged after advice) | n/a | same | `browser/app.mjs` shows allowed moves + why the hint is permitted; unchanged posted state asserted in every `tests/hint-flow.test.mjs` case | Tests observed; **browser not yet observed** |
| Peer trace browser → adapter → validator → display | | | | **Not done: needs partner** |
| Rejection, fallback, UI failure states, stale discard | n/a | `lab.py serve` modes validation / timeout via API | validation and timeout both return fallback east (see table below) | API observed; **browser checks pending (browser-checks.md)** |
| Own unit/integration checks (`node --test tests/*.test.mjs`) | n/a | `npx tsc -p tsconfig.json`; `node --test tests/*.test.mjs` | tests 44, pass 44, fail 0 (29 supplied + 15 owned) | Observed 2026-11-27 |
| Seeded failure diagnosed (request ID → event) | n/a | `node dist/server.js --mode validation\|timeout --port 4311 --events-file ...` + POST /api/hint | IDs match their events (below) | Observed via API; **repeat in the browser using the displayed ID** |
| PR / local review decision | | | | **Pending reviewer (partner)** |
| Release candidate in local host (URL, restart command) | | `python lab.py serve --candidate project/game --mode success` → http://127.0.0.1:4310 | | **Pending: run and record** |

## Bounded refactor

- Component and interface (signature, inputs, outputs, no mutation):
  `src/presentation.ts`, served to the browser as `/dist/presentation.js`.
  - `describeMoves(board, state) -> { options, permitted, summary }`. There is one option per direction in N/E/S/W order: `{ direction, permitted, reason, target, collects, outcome }`.
  - `explainHint(board, state, direction | null) -> string`. Says why the offered direction is permitted, or not.
  - Both are pure functions and never mutate their inputs. Legality comes only from `allowedActions` and `evaluate` in `rules.ts`. Neither function applies a move.
- Exactly what changed from supplied code (files/functions):
  - **Added** `src/presentation.ts`.
  - **Modified** `browser/index.html`: added `<p id="allowed">` and `<p id="why">`.
  - **Modified** `browser/app.mjs`:
    - imports `describeMoves` and `explainHint`
    - `render()` writes the allowed-moves summary
    - `showAdvice(text, why)` also writes or clears `#why`
    - `move()` clears advice after an accepted move. Supplied behaviour left old advice on screen.
    - `onHint()` passes the explanation for the request-time snapshot
  - The stale-version check and the `move()` state replacement are unchanged.
  - No supplied `src/*.ts` or supplied test file changed.
- Tests (normal, boundary) and their independent expectations:
  - **Normal cases**, with expected values written from board facts (wall (1,1), t1 at (2,0), exit (2,2), north = y-1):
    - start: east and south allowed, north and west at the edge
    - beside the wall at (1,0): south blocked by the wall, east collects t1
    - near the goal: south wins
  - **Boundary cases:**
    - a won game has no moves and a null hint
    - the final move loses
    - reaching the exit without t1 doesn't win
    - an illegal north is never explained as permitted
    - the inputs are not mutated

## Failure linked to its event

Observed 2026-11-27 by POSTing to the local host, not from the browser. **Repeat this in the browser, copy the displayed request ID and its terminal line, and replace these rows.**

| Mode | Browser request ID | Displayed result | Terminal event line | Cause |
|---|---|---|---|---|
| validation | hint-6646897f (API) | fallback east, "A permitted next move." | `{"requestId":"hint-6646897f","latencyMs":1.02,"outcome":"validation-failure","fallback":true}` | Stub offered north at (0,0), which is off the board, so validation rejected it |
| timeout | hint-5bc396ad (API) | fallback east, "A permitted next move." | `{"requestId":"hint-5bc396ad","latencyMs":2003.8,"outcome":"timeout","fallback":true}` | Hanging client hit the 2000 ms deadline |

The `outcome` field tells the two failures apart, since both show the same fallback.

Unfinished criteria (honest list):
- The real-browser checks in browser-checks.md haven't been observed.
- The request-ID-to-event link hasn't been redone with an ID displayed in the browser.
- The peer trace, the reviewer decision and the PR are pending a partner. Pairing is awaiting the trainer's answer.
- The release candidate run isn't recorded yet (URL and restart command).
- The human usefulness column in evaluation-record.md is still empty.
- No git commits, because git is not installed.
