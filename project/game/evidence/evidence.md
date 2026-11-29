# P3 evidence record (keep it short)

Pair / personal branch: `p3-mageshwaran`

**Authorship:** I wrote the code, the tests and the evidence, and I ran every check myself. I used AI only
for formatting, rephrasing where required and fixing errors (see assistance-record.md).

**Version control:** I used Git (`git version 2.56.1.windows.1`) for commits, pushes and pulls. The commits
are pushed to the GitHub remote `origin` on `master`. The personal branch `p3-mageshwaran` is also pushed and
tracks `origin/p3-mageshwaran`. The initial commit `e03faed` already contains the P3 implementation, so there is no
separate commit of the unchanged starter. Changes from the supplied `starter/` were identified by comparing
the two folders (see review-record.md).

| Milestone | Commit | Command(s) run | Actual result | Observed / unverified |
|---|---|---|---|---|
| Baseline (`make test CANDIDATE=project/game`) | `e03faed` (no separate starter-only commit) | `Copy-Item -Recurse starter project/game`; `npm ci` in project/game; `python lab.py test --candidate project/game` | tests 29, pass 29, fail 0, "PASS supplied adapter checks" | Observed 2026-11-27 |
| Refactor: interface + normal/boundary tests | `e03faed` | `npx tsc -p tsconfig.json`; `node --test tests/*.test.mjs` | `src/presentation.ts` added; 9 tests in `tests/presentation.test.mjs` pass | Observed |
| Hint integrated (state unchanged after advice) | `e03faed` (code); `8e8f352` (browser checks) | same | `browser/app.mjs` shows allowed moves + why the hint is permitted; unchanged posted state asserted in every `tests/hint-flow.test.mjs` case | Tests observed; browser observed 2026-11-29 in Edge (browser-checks.md) |
| Peer trace browser → adapter → validator → display | | | | **Not done: needs partner** |
| Rejection, fallback, UI failure states, stale discard | `8e8f352` | `lab.py serve` modes validation / timeout, via the API and in the browser | validation and timeout both return fallback east (see table below) | API and browser observed 2026-11-29 in Edge; loading, unavailable server and stale/reset discard all pass (browser-checks.md) |
| Own unit/integration checks (`node --test tests/*.test.mjs`) | `e03faed` | `npx tsc -p tsconfig.json`; `node --test tests/*.test.mjs` | tests 44, pass 44, fail 0 (29 supplied + 15 owned) | Observed 2026-11-27 |
| Seeded failure diagnosed (request ID → event) | `39807dc` | `python lab.py serve --candidate project/game --mode validation\|timeout`; click Hint in the browser | Browser IDs hint-bb1ed443 (validation-failure) and hint-9a3252e5 (timeout) match their terminal events (below) | Observed 2026-11-29 in the browser (Edge) |
| PR / local review decision | PR #1 merge `518f0a5`; PR #2 merge `fb99a13` | Opened PRs `p3-mageshwaran` → `master` on GitHub | PR #1 ("Update evidence: authorship, git history and pushed branch", 1 commit, 3 files, +31 −21) merged into `master` by me. No reviewer was assigned.<br>PR #2 (lab brief, release candidate, PR #1 record and Edge version: commits `02e1336`, `75d2e82`, `5759500`; 4 files, +72 −52) merged into `master` as `fb99a13`. After PR #2, `master` and `p3-mageshwaran` are in sync | PRs observed 2026-11-29; **reviewer decision pending (partner)** |
| Release candidate in local host (URL, restart command) | `4828903` | `python lab.py serve --candidate project/game --mode success` → http://127.0.0.1:4310. Restart: Ctrl+C, then run the same command again | Compiled (`tsc -p tsconfig.json`) and served on http://127.0.0.1:4310. A hint request gave `{"requestId":"hint-b6d94784","latencyMs":1.29,"outcome":"model-success","fallback":false}`. No errors | Observed 2026-11-29 |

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

Observed 2026-11-29 in Microsoft Edge (http://127.0.0.1:4310). Each request ID was copied from the browser and matched to its terminal event line.

| Mode | Browser request ID | Displayed result | Terminal event line | Cause |
|---|---|---|---|---|
| validation | hint-bb1ed443 | Suggested east, source fallback | `{"requestId":"hint-bb1ed443","latencyMs":1.4254000000000815,"outcome":"validation-failure","fallback":true}` | Stub offered north at (0,0), which is off the board. Validation rejected it and the game returned the fallback east move |
| timeout | hint-9a3252e5 | Suggested east, source fallback | `{"requestId":"hint-9a3252e5","latencyMs":2014.5639,"outcome":"timeout","fallback":true}` | The request timed out after about 2 seconds (2000 ms deadline) and the game returned the fallback east move |

In both modes the browser and terminal request IDs matched.

The `outcome` field tells the two failures apart, since both show the same fallback.

Unfinished criteria (honest list):
- The peer trace and the reviewer decision are pending a partner. Pairing is awaiting the trainer's answer.
- PRs #1 and #2 were merged before a partner review, so the review decision will be recorded after the merge.
