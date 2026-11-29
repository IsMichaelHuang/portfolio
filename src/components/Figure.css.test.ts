/// <reference types="node" />
import { readFileSync } from 'node:fs'

const css = readFileSync('src/components/Figure.module.css', 'utf8')

function rule(selector: string): string {
  const start = css.indexOf(`${selector} {`)
  if (start < 0) throw new Error(`missing rule ${selector}`)
  return css.slice(start, css.indexOf('}', start))
}

describe('Figure unit sizes', () => {
  it('row unit uses the lead size', () => {
    expect(rule('[data-size="row"] .unit')).toMatch(
      /font-size:\s*var\(--text-lead\)/,
    )
  })

  it('hero unit still uses the statement size', () => {
    expect(rule('[data-size="hero"] .unit')).toMatch(
      /font-size:\s*var\(--text-statement\)/,
    )
  })
})
