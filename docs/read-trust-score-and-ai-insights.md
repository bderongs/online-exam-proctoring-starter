# Read the trust score and AI Insights

Each finished session has a **trust score** from 0 to 100, and, where AI Insights is on, an analysis with a recommended action (`APPROVE_AUTOMATICALLY`, `PERFORM_SPOT_CHECK`, `CONDUCT_INVESTIGATION` or `VOID_AUTOMATICALLY`), a summary and flagged moments.

## How the starter does it

- `Proctor.end()` runs in the candidate's browser, so by default it does **not** return the score. The candidate shouldn't be able to tell whether they were flagged.
- Instead the server reads `GET /api/proctor/sessions/{sessionId}` with the API key (`GET /api/attempts/:ref/result` in `server.js`) and passes only the fields the results page shows.
- The analysis runs after the session ends, so the results page polls until it arrives.
- The `session.completed` webhook also carries the score, and `review.completed` carries the score after a reviewer's changes.

`aiAnalysis.reviewActionsSince` above zero means a reviewer has changed the scoring since the analysis ran, so read the analysis as historical commentary.

## Full reference

- [API access to session data](https://www.proctorsafe.eu/docs/integration#api-access-to-session-data)
- [Response format](https://www.proctorsafe.eu/docs/integration#response-format)
- [Understanding trust scores](https://www.proctorsafe.eu/docs/integration#understanding-trust-scores)
