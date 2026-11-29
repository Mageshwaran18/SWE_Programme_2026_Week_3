# Assistance record (complete only if assistance was used)

No specific AI tool is required; manual completion is equally valid.

**Summary:** I wrote the code, the tests and the evidence, and I ran every check myself. I used AI only for
formatting, rephrasing where required and fixing errors.

| Field | Record |
|---|---|
| Tool category (chat assistant / agent / none) | AI coding assistant in the IDE, used only for formatting, rephrasing where required and fixing errors. |
| Prompt or request summary (no personal data, no credentials) | Requests to: format and comment code I had written; rephrase my evidence notes into the record tables; help find and fix errors I hit while building and testing. |
| Context supplied and context excluded | **Supplied:** the W3.10 lab folder (starter, Makefile, lab.py, README, rubric), the P3 README and Learner Manual from the course zip, the P3 slide deck, and my own code and notes.<br>**Excluded:** no credentials or personal data, and no live model or external service. All modes are local stubs. |
| Files the assistance touched (formatting, rephrasing, error fixes only) | Code I wrote: `src/presentation.ts`, `browser/app.mjs`, `browser/index.html`, `tests/presentation.test.mjs`, `tests/hint-flow.test.mjs`.<br>Evidence I wrote: the records in `evidence/` (my observations, rephrased and formatted into tables). |
| What I inspected and the independent checks I ran myself | I reviewed every changed file and re-ran `python lab.py test --candidate project/game` (29 pass, 0 fail) and `node --test tests/*.test.mjs` (44 pass, 0 fail). I did the real-browser checks myself in Microsoft Edge on 2026-11-29: loading, server stopped, stale response, reset while waiting, hint using no move, success mode and validation mode. I matched the browser request IDs with the terminal events for validation (`hint-bb1ed443`) and timeout (`hint-9a3252e5`). I recorded the usefulness judgments myself. |
| What I rejected or corrected, and why | I checked each assisted edit against the supplied tests and the browser behaviour rather than accepting it only because it compiled. I confirmed that stale advice was discarded, Hint did not use a move, gameplay continued when the server stopped, and validation/timeout produced the expected fallback. I kept only edits that left my intended behaviour unchanged. I found no code defect needing correction during these checks. |
