# Figure label size

Branch: `fix/figure-label-size`, cut from main.

## Goal

The label under each row figure, for example "unit tests" under 157,
grows from 18px to 22px.

## Change

- In `src/components/Figure.module.css`, the rule
  `[data-size="row"] .unit` changes its font size from
  `var(--text-body)` to `var(--text-lead)`.
- Hero and band labels do not change.
- The base `.unit` rule still uses `--text-meta`, so the README line
  for `--text-meta` stays true.

## Tests first

- `e2e/layout.spec.ts`, test K3: the title and the expectation change
  from 18px to 22px. It fails before the edit.
- New `src/components/Figure.css.test.ts` reads the CSS with
  `readFileSync`, the way `src/contrast.test.ts` does. It checks two
  things. The row unit rule uses `var(--text-lead)`. The hero unit
  rule still uses `var(--text-statement)`.

## Docs

- README: the line "Its caption is 18px at weight 500." becomes 22px.
- README token table: the `--text-lead` row adds "row figure
  captions". The file keeps the same number of lines.

## Risks and rollback

- A 22px label could wrap more on phones. Check the page at 375px.
- Rollback is a revert of this one commit.

## The four questions

1. Regressions: a 22px label wraps sooner on narrow screens. The e2e
   fit tests pass from 320px to 1920px, and a 375px preview shows no
   sideways scroll. None found.
2. Security: the change is one CSS token. It adds no input, data or
   dependency. None found.
3. Efficiency: the change reuses an existing token and adds no CSS.
   None found.
4. More tests: K3 checks the computed size in a browser, and
   `Figure.css.test.ts` checks the rule. None needed.
