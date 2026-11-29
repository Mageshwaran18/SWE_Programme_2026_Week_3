# P3 advice evaluation record

Automatic checks (shape, legality, unchanged state) and human usefulness judgments are recorded
separately. A local stub validates the application flow; it does not establish real model quality. Label
any previously recorded model example explicitly as **recorded**.

Actual suggestions below were obtained on 2026-11-27 by POSTing each state to `/api/hint` on the local
host (`node dist/server.js --mode <mode> --port 4311`), not through the browser. "Legal" is the automatic
result (handler validation against `allowedActions`; also asserted in `tests/hint-flow.test.mjs`).
**The "Helpful?" column is a human judgment and must be filled in by me (the learner), not by a tool.**

| Case | State (position, moves, collected, status) | Mode | Actual suggestion + explanation | Legal? (automatic) | Helpful? (human) | Why (board fact / consequence) |
|---|---|---|---|---|---|---|
| Initial state | (0,0), 6, [], playing | success | east: "Explore the open eastern square." (source model, hint-6d9dca96) | Yes: allowed = east, south | _to fill_ | Board fact: east leads to (1,0), next to t1 at (2,0); south leads away from t1. |
| Beside a wall | (1,0), 5, [], playing | success | east: "Explore the open eastern square." (source model, hint-86a20659) | Yes: allowed = east, west (south = wall) | _to fill_ | Board fact: east lands on t1 (+10); the text does not mention the treasure. |
| Near goal | (2,1), 3, [t1], playing | success | south: "Explore the open southern square." (source model, hint-c1e1faf7) | Yes: allowed = north, south | _to fill_ | Board fact: south is the exit with t1 held, so it wins; the text does not say so. |
| Completed game | (2,2), 2, [t1], won | success | null hint (source fallback, hint-04cdab76, outcome no-action, no model call) | Yes (nothing offered) | _to fill_ | No permitted action exists, so no move is invented. |
| Deliberately irrelevant explanation | (0,0), 6, [], playing | irrelevant | east: "Bananas are yellow." (source model, hint-24210e1d) | Yes: passes every automatic gate | _to fill_ | Legal direction, but the explanation says nothing about t1 or the exit: legality alone is not usefulness. |
