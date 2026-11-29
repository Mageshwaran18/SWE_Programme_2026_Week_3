# Assistance record (complete only if assistance was used)

No specific AI tool is required; manual completion is equally valid.

| Field | Record |
|---|---|
| Tool category (chat assistant / agent / none) | Agent: an AI coding agent in the IDE was used to rectify errors and bugs.|
| Prompt or request summary (no personal data, no credentials) | "Do P3": implement the P3 hint project on the W3.10 reference starter, following the P3 README and the Learner Manual |
| Context supplied and context excluded | **Supplied:** the W3.10 lab folder (starter, Makefile, lab.py, README, rubric), the P3 README and Learner Manual from the course zip, and the P3 slide deck.<br>**Excluded:** no credentials or personal data, and no live model or external service. All modes are local stubs. |
| Files the assistance changed (from the diff) | `src/presentation.ts` (new), `browser/app.mjs`, `browser/index.html`, `tests/presentation.test.mjs` (new), `tests/hint-flow.test.mjs` (new), and the drafts in `evidence/` |
| What I inspected and the independent checks I ran myself | I reviewed the changed project files and re-ran python lab.py test --candidate project/game, which passed 29 tests with 0 failures. I also performed the real-browser checks myself for loading, server stopped, stale response, reset while waiting, hint using no move, success mode and validation mode. I matched the browser request IDs with the terminal events for validation and timeout.|
| What I rejected or corrected, and why | I checked the generated work against the supplied tests and browser behaviour rather than accepting it only because it compiled. I confirmed that stale advice was discarded, Hint did not use a move, gameplay continued when the server stopped, and validation/timeout produced the expected fallback behaviour. I did not identify a code defect requiring correction during these checks.|
