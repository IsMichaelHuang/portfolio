# Newer projects on the portfolio

## Context

Michael asked which newer GitHub repos show his work best. He chose
these changes for the Projects section:

- Replace the old BudgetTracker card with BetterWealth. It is the
  same repo, renamed and grown: Plaid, a 12-tool MCP server and more
  than 4,800 tests.
- Add SecondBrain. It is a wiki that Claude maintains, with 313
  pytest tests.
- Add FriendCRM. It is a people graph, self-hosted on a Raspberry Pi.
- Drop the Modular Resume Build System card. Its repo now shows under
  "Also on GitHub" when it is pinned.

All three new repos are private, so their cards have no Code link.

## Verified facts (checked 2026-11-29)

- BetterWealth: first commit 2025-05-22, 1,890 commits. `vitest list`
  gives backend 896 unit and 895 integration tests, and frontend
  3,028 tests: 4,819 in all. It uses React 19, Express 5,
  PostgreSQL, Plaid, zod and JWT. The MCP server has 12 tools, and
  all are marked read-only. It runs on a Raspberry Pi, with CodeQL in
  CI. The data moved from MongoDB to PostgreSQL in Feb 2026.
- SecondBrain: first commit 2026-11-25. `pytest --collect-only`
  finds 313 tests. A background worker turns Claude Code sessions
  into wiki commits in a locked-down child process. It never pushes.
  A PreToolUse guard and git hooks limit what the agent writes.
- FriendCRM: first commit 2026-11-26. Tests: backend 67 unit and 59
  integration, frontend 339, scripts about 63: about 528 in all. It
  uses React 19, Express 5, PostgreSQL and react-force-graph-2d. It
  runs on a Pi behind Tailscale. A systemd timer runs at 03:40 each
  day, and a gpg-encrypted rclone copy goes to Google Drive.

## PR 2: `feature/newer-projects`

Data change in the `featured` array of `src/data/work.ts`. The order
is:

1. `better-wealth`. Figure "4,800+" with unit "Vitest tests". Period
   "May 2025 — Present". Four highlights. The bold runs are
   "12 read-only tools" and "4,800+".
2. `second-brain`. Figure "300+" with unit "pytest tests". Period
   "Nov 2026 — Present". Three highlights. The bold run is "300+".
3. `friend-crm`. Figure "500+" with unit "automated tests". Period
   "Nov 2026 — Present". Three highlights. The bold run is "500+".
4. `light-commands`. No change.

A number with a "+" stays true as the repos grow. `countFrame` in
`src/lib/figure.ts` keeps the suffix, and `figureWidth` counts "+" as
one digit width.

Tests came first and failed before the data change:

- `src/data/figures.test.ts`: the agreed values and units now name
  the three new ids. `budget-tracker` and `resume-builder` are gone.
- `src/sections/Projects.test.tsx`: new heading order and literal
  bullets, the four bold runs, no Code link on any featured row, and
  a pins test where ResumeBuilder now shows and FactChecker stays out
  because it is a hackathon repo.
- `src/sections/Projects.empty.test.tsx`: it needed a new pin. It
  used ResumeBuilder as the only pin, and that repo is no longer
  featured. It now uses the hackathon repo, which is still claimed.
- `e2e/projects.spec.ts`: four rows, and three rows with a figure.

## Review decisions that changed the plan

Accepted:

- BetterWealth bullet 2 starts with "Connected bank accounts through
  the Plaid API". Production use is not verified.
- BetterWealth bullet 4 ends with "across unit, integration and UI
  suites".
- SecondBrain bullet 1 ends with "and each fact links back to its
  source page".
- SecondBrain bullet 2 says "on its own branch for me to review,
  never pushing".
- SecondBrain bullet 3 says "limit which files the agent may read or
  write".

Rejected:

- "12 tools, all marked read-only": every tool is a `get_*` query and
  is declared read-only. So "12 read-only tools" is exact.
- "per-user authorization": the old card made this claim, and Michael
  wrote it.
- A change to the `e2e/polish.spec.ts` hover test: pins also render
  "Code" links with the same class, so the test still finds one.

## Found in verification

- `e2e/type.spec.ts` allowed at most eight figure sizes. Each row
  figure gets a size from its width, so the new figures make ten.
  Michael approved a cap of ten. The README line says ten.

## The four questions

1. Regressions: ResumeBuilder now shows under "Also on GitHub" when it
   is pinned, because no card claims it. This is intended. The figure
   size cap rises from eight to ten, with Michael's approval.
2. Security: the change is static text. It names three private repos
   but gives no URL, host name or secret. None found.
3. Efficiency: data only, no new code. None found.
4. More tests: the counts are floors ("4,800+", "300+", "500+"), so
   they stay true as the repos grow. Recount before you raise them.
