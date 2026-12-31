# TradeShield AI: project rules

Spec: docs/SPEC.md and docs/DESIGN.md (background: docs/report.pdf; SPEC wins on any conflict).

## Autonomy
- Work end to end without asking. Choose sensible defaults and log them in DECISIONS.md.
- Install packages, run commands, run tests, use the browser and deploy to this project's Firebase without confirming.
- Stop and ask only for: login or credentials, anything that needs billing (Blaze), deleting files outside this folder, or deleting live data.

## Hard rules
- Firebase only: Hosting, Auth, Firestore, AI Logic. No other backend or database. Stay on the free Spark plan (no Cloud Functions).
- Education and paper trading only. No real orders, no profit promises, no price predictions, no broker or deposit links.
- All money maths is plain TypeScript with unit tests. AI only explains; it never calculates or overrides limits. The app works with AI off.
- Label every price as sample, historical or simulated. Missing input shows "Insufficient data".
- Firestore: each user reads and writes only their own documents. Never use open rules. No secrets in git.
- Never claim something passed unless you ran it. Fix failures; do not skip or weaken tests.
