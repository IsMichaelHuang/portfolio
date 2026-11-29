# Plan: Take the dev-tool majors that work today

## Context

Dependabot PR 34 bumps nine dev tools to new major versions. Its CI
fails at `npm ci` with ERESOLVE. The cause is `typescript-eslint`
8.74.0, the newest release. Its peer range is `typescript >=4.8.4
<6.1.0`, so it does not accept TypeScript 7.

The session that started this work gave the task. That task is the
approval of this plan. The SOP still applies: Sonnet reviewers check
the plan, a Sonnet dev agent builds it test-first, and nothing is
merged without Michael.

## Findings from a probe

A probe worktree off `main` installed seven of the majors together.
All local checks passed with no change to code or configuration:
lint, `npm test` (28 files, 177 tests, after the build), the
Playwright suite (158 tests) and `npm run check:limits`. `npm audit`
reports 0 vulnerabilities.

| Package | From | To | Peer facts |
|---|---|---|---|
| `eslint` | 9.39 | 10.16 | all plugins accept `^10` |
| `@eslint/js` | 9.39 | 10.0.1 | peer `eslint ^10` |
| `vite` | 7.3 | 8.4 | vitest 5.1 accepts `^8` |
| `@vitejs/plugin-react` | 5.1 | 6.3 | peer `vite ^8` |
| `@testing-library/jest-dom` | 7.0 | 8.0 | peer `vitest >=5 <6` |
| `globals` | 16.5 | 17.14 | no peers |
| `eslint-plugin-react-refresh` | 0.4 | 0.5.8 | peer `eslint ^9 \|\| ^10` |

ESLint 10 adds `no-unassigned-vars` and `preserve-caught-error` to
the recommended rules. The code has no hits. `reactRefresh.configs.vite`
still exists in 0.5, and `--print-config` shows its rule is on.
`src/test/setup.ts` already imports `@testing-library/jest-dom/vitest`,
the entry point that jest-dom 8 keeps.

Two majors stay out:

- `typescript` 7: `typescript-eslint` 8.74 accepts only `<6.1.0`.
- `@types/node` 26: the site builds and runs on Node 24 (`.nvmrc`),
  so the types stay on 24.

## Goal

One PR from `chore/dev-majors` off `main` takes the seven majors.
Dependabot stops proposing the two held majors, and each hold names
its blocker. PR 34 closes with a link to the new PR.

## Non-goals

- No TypeScript 6. PR 34 does not include it. After this change,
  Dependabot can propose `typescript` 6.0.x in its own PR, because
  6.0 is inside the `typescript-eslint` range. In the probe,
  `typescript` 6.0.3 passed `tsc -b` and lint, so that PR can pass.
- No change to app code, ESLint rules or Vite configuration.
- No change to the Dependabot schedule or groups.

## Acceptance criteria

1. After a clean `npm ci`, lint, `npm test`, `npm run test:e2e`
   and `npm run check:limits` all pass.
2. Given `package.json`, then the seven packages use the new majors,
   `typescript` stays `~5.9.3` and `@types/node` stays `^24`.
3. Given `.github/dependabot.yml`, then the npm entry ignores
   `typescript` `>=7` and `@types/node` `>=25`. A one-line comment
   above each entry names the blocker.
4. Given GitHub CI on the new PR, then it passes, or fails only
   because of a billing block (`~/.claude/GITHUB.md`).

## Design

- `package.json` and `package-lock.json`: `npm install --save-dev`
  with the seven versions from the table. The ranges become caret
  ranges on the new majors, for example `eslint ^10.16.0` and
  `vite ^8.4.0`.
- `.github/dependabot.yml`: an `ignore` list on the npm entry:

```yaml
    ignore:
      # typescript-eslint 8.74 supports only typescript <6.1.0.
      - dependency-name: typescript
        versions: [">=7"]
      # Node 24 (.nvmrc) runs the site, so its types stay on 24.
      - dependency-name: "@types/node"
        versions: [">=25"]
```

- `scripts/workflows.test.ts`: a `dependabot.yml` block that reads
  the file as text with the `read` helper, like the other blocks in
  that file. The repo has no YAML parser, and one test does not
  justify a new dependency. The block cuts out the npm entry only,
  so an ignore under `github-actions` cannot pass. Cases:
  - the npm entry exists.
  - for `typescript` `>=7` and `@types/node` `>=25`: a `# ` comment
    line, then `- dependency-name:` (quotes optional), then
    `versions: [...]`, in that order. The test does not check the
    comment words, so a new blocker text does not break it.
  - the npm entry has exactly two `dependency-name:` lines.
  - the `github-actions` entry has no `ignore:`.
- `README.md`: one sentence after the Dependabot line names the two
  holds and points to `.github/dependabot.yml` for the reasons.

## Tasks

One task, one dev agent, because the files overlap.

1. Red: add the `dependabot.yml` tests to
   `scripts/workflows.test.ts`. Run `npx vitest run
   scripts/workflows.test.ts`. They fail because no ignore list
   exists.
2. Green: add the ignore list to `.github/dependabot.yml` and the
   README sentence. Run `npm test`. Commit the test, the YAML and
   the README with this plan.
3. Install the seven majors. Run the full local checks (criterion
   1). Commit `package.json` and `package-lock.json` only.

No test pins the version ranges in `package.json`. The repo has no
such test for any package, and the diff shows them. Criterion 2 is
checked in review.

## PR breakdown

One PR. It is about one thing: the dev-tool majors from PR 34. The
lockfile makes the diff large. Without it, the diff is under 100
lines.

## Test plan

- Criterion 1: the four local commands, then CI.
- Criterion 2: `git diff main -- package.json` in review.
- Criterion 3: the new tests in `scripts/workflows.test.ts`.
- Criterion 4: the CI run on the PR.
- Vite 8 dev server: the main agent starts `npm run dev`, opens
  `/portfolio/`, and reads the page and its meta tags. The tests
  cover only the build and `vite preview`.

## Risks

- Vite 8 uses Rolldown in place of Rollup and esbuild. The build
  output can change. `scripts/dist.test.ts` and the Playwright suite
  run on the built site, and both pass.
- ESLint 10 can find new problems in later code. That is the goal of
  the rule changes, not a risk to the site.
- Only dev tools change. The deployed site has no new runtime
  dependency.

## Rollback

Revert the merge commit. The lockfile returns to the old versions,
and Dependabot proposes the majors again.

## Review log

Two Sonnet reviewers read the plan: correctness, and tests with
docs and limits. They found no blockers.

- Major, accepted: the test was too vague. It now cuts out the npm
  entry and has four named cases.
- Major, accepted: the README Dependabot line did not name the
  holds. One sentence goes in with the test.
- Major, accepted: nothing ran the dev server under Vite 8. The test
  plan adds a dev-server check by the main agent.
- Minor, accepted: the caret ranges and the commit order are now
  stated.
- Minor, decided: hold `typescript` at `>=7`, not `>=6`. The task
  names TypeScript 7, and 6.0.3 passed `tsc -b` and lint in the
  probe.
- Minor, rejected: no test for the `package.json` ranges. No other
  package has one, and the diff shows them.
- No change needed: `npm ls` in the probe shows no peer problems. The two
  new ESLint rules and `react-refresh/only-export-components` are
  on.

## The four questions

1. Regressions: none found. Only dev tools change. Lint, 182 unit
   tests, 158 Playwright tests and the file limits pass after a
   clean `npm ci`. The Vite 8 dev server renders `/portfolio/` with
   no console errors, and its 18 meta tags are single-line.
2. Security flaws: none found. No runtime dependency changes, and
   `npm audit` reports 0 vulnerabilities. The Dependabot holds block
   only two majors. Patch and minor updates of both still arrive.
3. Efficiency: none found. No code changes. The lockfile is about
   500 lines shorter, because Vite 8 needs fewer packages.
4. More tests: none found. The new `dependabot.yml` tests cover the
   holds. The build, preview and dev server checks cover Vite 8.
