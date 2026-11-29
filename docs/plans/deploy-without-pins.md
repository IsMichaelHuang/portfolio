# Plan: Deploy without a pin refresh

## Context

The daily deploy at 2026-11-29 05:27 UTC (run 46229238198) failed at the
"Fetch pinned repos" step with "No usable pinned repos". The GitHub
profile has no pinned repositories now: the GraphQL API returns
`pinnedItems.totalCount: 0` and `itemShowcase.hasPinnedItems: false`.
The four repos in the committed `src/data/projects.ts` are still
public.

`fetch-pinned.ts` throws on zero usable repos by design, and leaves
the file untouched. But the deploy job stops at that step, so no
build runs. While the profile has no pins, every push to `main` also
fails to deploy. The live site stays on the last good deploy.

Michael asked for work to go on without him. His message in chat is
the approval of this plan. The SOP still applies: Sonnet reviewers
check the plan, a Sonnet dev agent builds it test-first, and nothing
is merged.

## Goal

A failed pin refresh does not block a deploy that a push or a manual
run starts. That deploy builds with the committed
`src/data/projects.ts`, the last pins that passed review. The daily
scheduled run still fails on a failed refresh, so Michael still gets
the GitHub failure email.

## Non-goals

- No change to `fetch-pinned.ts`. Zero usable repos stays an error,
  because an empty API reply can also be a glitch.
- No change to the rendered site, data or styles.
- No decision about the empty pins. That is Michael's call: re-pin
  repos on the profile, or ask for zero pins to be a valid state.

## Acceptance criteria

1. If "Fetch pinned repos" fails in a push or `workflow_dispatch`
   run, the Build, upload and deploy steps still run.
2. If "Fetch pinned repos" fails in a scheduled run, the job fails
   as it does now.
3. If the fetch fails, `src/data/projects.ts` is the committed file.
   The script never writes on failure, and
   `scripts/fetch-pinned.test.ts` already tests that.
4. The README and the `deploy.yml` header describe this behavior.

## Design

One line on the fetch step in `.github/workflows/deploy.yml`:

```yaml
continue-on-error: ${{ github.event_name != 'schedule' }}
```

Step-level `continue-on-error` accepts an expression. A failed step
with it set to true shows an error annotation, but the job goes on
and passes. The step comment says why.

## Tasks

T1 (one dev agent), files: `.github/workflows/deploy.yml`,
`scripts/workflows.test.ts`, `README.md`.

Tests to write first, in the `deploy.yml` block of
`scripts/workflows.test.ts`. Tests 1 and 2 are red on the current file.
Tests 3 and 4 pass today and guard the change.

1. The text of the "Fetch pinned repos" step (from its `- name:` to
   the next `- name:`) contains the plain string
   `continue-on-error: ${{ github.event_name != 'schedule' }}` and
   `run: node scripts/fetch-pinned.ts`, so no `|| true` hides it.
2. The key `continue-on-error:` (matched as a key at line start, not
   as a word in a comment) appears exactly once in the file.
3. In `job(deploy, 'deploy')`, "Fetch pinned repos" comes before
   `- name: Build`.
4. The deploy job has no `if:` line, so no later step can skip
   itself after a failed fetch.

Then add the line, update the step comment and the file header, and
update the README "Projects data" and "Deployment" text. The README
must stay under 400 lines.

## PR

One PR, `fix/deploy-without-pins` into `main`.

## Test plan

- AC1, AC2: the new static tests on the workflow text. The exact
  expression is the only proof of the schedule branch. GitHub runs
  it, so the full proof is the next push run and the next daily run.
- AC3: the existing `rejects on zero usable repos without writing`
  case.
- AC4: review of the diff, and `scripts/readme.test.ts`.

## Risks

- A push deploy after a failed refresh ships the committed pins. If
  Michael unpinned repos on purpose, those old pins stay on the site
  until he re-pins or changes the zero-pins rule. That is the state
  the live site is in now, so it is no worse.
- A transient API failure (a 5xx or a rate limit) on a push run
  also ships the committed pins with a green check.
- A push run with a failed refresh shows green. The error annotation
  stays in the run summary, and the daily run still alerts.

## Rollback

Revert the PR. The deploy then stops on any failed refresh again.

## Review log

Two Sonnet reviewers: correctness and Actions semantics, and tests
and docs. No blockers.

Accepted: name which tests are red (major), match
`continue-on-error:` as a key so a comment cannot break the count
(major), use a plain string for the `${{ }}` text, assert the `run:`
line, add the no-`if:` guard, note transient failures, and give the
run time in UTC.

Rejected: an extra `::warning::` step. A failed step with
`continue-on-error` already shows an error annotation in the run
summary, so the extra step adds code for no new signal.

## Verification

The main agent read the diff and ran each check on the branch.

| Check | Result |
|-------|--------|
| Unit tests | 175 of 175 pass (baseline 171, plus 4) |
| Lint | pass |
| `check:limits` | pass |
| `deploy.yml` parses as YAML | pass |

Red step seen: tests 1 and 2 failed before the workflow change.
Test 1 failed because the step had no `continue-on-error`. Test 2
failed because the file had no such key, so `match()` returned null.
The plan first said test 2 passes today. That was wrong, and the
task list above now says so. Tests 3 and 4 passed on the old file by
design.

E2E did not run locally. The change touches no page code, and CI
runs E2E on the PR.

## The four questions

1. Regressions. The site and the build do not change. A scheduled run
   behaves as before. A push or manual run with a failed fetch now
   deploys the committed pins, where it stopped before. None found
   beyond this intended change.
2. Security. No new input, permission, secret or dependency. On a
   failed fetch the script writes nothing, so the build uses the
   reviewed committed file. The token stays in the one step. None
   found.
3. Efficiency. One YAML line. A second step to print a warning was
   rejected, because the failed step already shows an annotation. No
   action.
4. More tests before prod. The schedule branch has only the static
   test of the exact expression. The next push run and the next daily
   run on GitHub are the real proof. No open action.
