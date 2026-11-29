# W3.10 Lab brief — contextual hint design

Runtime observations are marked **observed** (date, how) or **automatic** (test). Synthetic game state only.
Observations were made on 2026-11-29 in Microsoft Edge 158.0.4370.45 at http://127.0.0.1:4310, unless the
detailed P3 evidence says otherwise (`project/game/evidence/`).

## 1. Feature

| Field | Your answer |
|---|---|
| Game | Treasure Hunt (supplied reference game, 3 x 3 board) |
| Player objective | Collect t1, then reach the exit before running out of moves. |
| One advice question (observable answer) | "Which permitted move can I try next?" |
| One example of useful advice (state + suggestion + why it helps) | **Observed:** at (1,0) with 5 moves, East was suggested. East moves to (2,0) and collects t1 for +10, so the advice helps the player progress toward the objective. |

## 2. Boundary

| Item | Your answer |
|---|---|
| Selected state fields posted by the browser | `boardId`, `stateVersion` and `state` = { `position`, `movesRemaining`, `score`, `collected`, `status` } |
| Fields projected into model input | Only `boardId`, `position`, `movesRemaining` and the server-derived permitted actions. `score`, `collected` and `status` are not sent to the model. |
| Who derives permitted actions (file/function) | The server, using `allowedActions()` in `src/rules.ts` (called from `src/handler.ts`). The model and browser are never the authority for legality. |
| Trace: browser client → handler → validator → event (files) | `browser/app.mjs` (`onHint`) → `browser/client.mjs` (POST `/api/hint`) → `src/handler.ts` → `src/request-hint.ts` / `src/validation.ts` → `src/instrumentation.ts` (terminal event) → browser display |
| Extra context your own game needs (if any) and the projection/contract/tests that change with it | No extra model context is needed for the reference game. The board and state are used in the browser so the presentation can explain why the suggested move is permitted; the server projection, contract and supplied tests are unchanged. |
| One component to integrate or refactor in P3 (name, interface, why bounded) | `src/presentation.ts`: `describeMoves(board, state)` and `explainHint(board, state, direction)`. Pure functions that return display data only. This keeps explanation/display logic separate from the core game rules and hint transport. Tested in `tests/presentation.test.mjs`. |

## 3. Acceptance examples

| # | Initial state | Action / input | Observable result | Automatic check or human review? |
|---|---|---|---|---|
| A1 valid advice | (0,0), 6 moves, `MODE=success` | Click Hint | East shown as permitted advice (source: model) | Automatic + observed |
| A2 structurally valid illegal advice | (0,0), 6 moves, `MODE=validation` | Click Hint; stub suggests North | Rejected; fallback East returned; event `validation-failure` | Automatic + observed (`hint-bb1ed443`) |
| A3 timeout | (0,0), 6 moves, `MODE=timeout` | Click Hint | Loading shown, then fallback East; event outcome `timeout` | Automatic + observed (`hint-9a3252e5`) |
| A4 unavailable server | (0,0), page loaded | Stop the server, click Hint, then East | "Advice unavailable; keep playing."; East still works | Observed |
| A5 unchanged state after advice | (0,0), 6 moves, score 0, collected [] | Click Hint without moving | Position (0,0), moves 6, score 0, collected [] unchanged | Automatic + observed |
| A6 null / no permitted action | Completed (won) game at (2,2) | Request a hint | No permitted action; null hint; no move invented; no model call | Automatic + observed (API) |
| A7 stale response (move or reset while waiting) | (0,0), `MODE=timeout` | Click Hint, then move or Reset before it returns | Old advice discarded; "State changed while waiting; request fresh advice." | Observed |
| A8 usefulness of an explanation | (0,0), `MODE=irrelevant` | Click Hint | Legal East but "Bananas are yellow."; legal advice can still be unhelpful | Human review |

Deterministic fallback order: **north → east → south → west, choosing the first permitted move** (and the
result when no action is permitted: **null**)

## 4. UI states

| Condition | Player sees | State/rule behaviour |
|---|---|---|
| Waiting | "Loading advice..." | Hint disabled; movement remains available |
| Valid current advice | Suggested move + source/request ID + explanation | Game state unchanged by Hint |
| Fails shape/legality | Safe fallback advice (source: fallback) | Invalid advice is not displayed |
| Client timeout/failure | Fallback advice from the server (source: fallback) | Game remains playable; event records the distinct cause |
| Server unreachable | "Advice unavailable; keep playing." | Existing local gameplay continues |
| State changed during request | "State changed while waiting; request fresh advice." | Old advice discarded |
| No permitted actions | No permitted action / no hint | No move invented, no model call |

## 5. Try the design

| Mode | Displayed source | Displayed request ID | Terminal event (outcome, fallback) | Matches my criterion? |
|---|---|---|---|---|
| success | model | hint-4c9a4bab | model-success, fallback false | Yes |
| validation | fallback | hint-bb1ed443 | validation-failure, fallback true | Yes |
| timeout | fallback | hint-9a3252e5 | timeout, fallback true | Yes |

**Observed** 2026-11-29: each displayed request ID matched its terminal event line. For success mode the
browser showed the same request ID and a model-source East suggestion; terminal event:

```
{"requestId":"hint-4c9a4bab","latencyMs":1.1935000000012224,"outcome":"model-success","fallback":false}
```

Mismatches between my criteria and supplied behaviour / reference assumptions that change for my game:

- No mismatches found between my criteria and the supplied behaviour.
- The application uses deterministic local stubs rather than a live model provider, so `source: model`
  names the accepted adapter path, not a real model call.
- A legal suggestion is not automatically useful, as the irrelevant "Bananas are yellow." explanation shows.

## 6. Individual explanation

- Rejected north advice at (0,0): outcome recorded = **`validation-failure`**; the player can still move
  because hint validation and fallback do not perform or block normal game movement.
- Why displaying advice must not invoke the move operation: a hint should only give information.
  **Observed:** requesting Hint left position (0,0), moves 6, score 0 and collected [] unchanged.
- One difference between legal and useful advice: a move can be legal while the explanation is useless.
  For example, East was legal but "Bananas are yellow." did not explain anything about the board, treasure
  or goal.
- One concrete acceptance criterion and the test or observation that establishes it: while a hint is
  loading, Hint must be disabled but movement must remain possible. **Observed:** "Loading advice..."
  appeared, Hint was disabled, and East still moved the player.

## Support used

Independent: I wrote the answers and made the observations myself; AI was used only for formatting and
rephrasing.
