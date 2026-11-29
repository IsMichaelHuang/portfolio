import { existsSync, readFileSync } from 'node:fs'

const read = (f: string) =>
  existsSync(f) ? readFileSync(f, 'utf8') : ''
const ci = read('.github/workflows/ci.yml')
const deploy = read('.github/workflows/deploy.yml')

// Text of one top-level job: from "  name:" to the next job.
const job = (src: string, name: string) => {
  const m = src.match(new RegExp(`^  ${name}:\\n(?:(?:   |$).*\\n?)*`, 'm'))
  return m ? m[0] : ''
}

describe('ci.yml', () => {
  it('exists', () => expect(ci).not.toBe(''))
  it('runs on pull_request and workflow_call', () => {
    expect(ci).toMatch(/^ {2}pull_request:/m)
    expect(ci).toMatch(/^ {2}workflow_call:/m)
  })
  it('never uses pull_request_target', () => {
    expect(ci).not.toContain('pull_request_target')
  })
  it('only grants contents: read', () => {
    const perms = [...ci.matchAll(/^\s*([a-z-]+): (read|write|none)$/gm)]
    expect(perms.map((m) => m[0].trim())).toEqual(['contents: read'])
  })
  // npm test builds dist/ first (pretest), so CI needs no Build step.
  it('has no separate build step', () => {
    expect(ci).not.toMatch(/^\s*run: npm run build\s*$/m)
  })
  it('runs unit tests with npm test', () => {
    expect(ci).toMatch(/- name: Unit tests\n\s*run: npm test\s*$/m)
  })
  it('keeps pretest as the build', () => {
    const pkg = JSON.parse(read('package.json'))
    expect(pkg.scripts.pretest).toBe('npm run build')
  })
})

describe('deploy.yml', () => {
  it('has no pull_request trigger', () => {
    expect(deploy).not.toMatch(/pull_request/)
  })
  it('calls ci.yml and deploy needs it', () => {
    expect(job(deploy, 'ci')).toContain('uses: ./.github/workflows/ci.yml')
    expect(job(deploy, 'deploy')).toMatch(/needs: ci\b/)
  })
  it('grants actions: write only in keepalive', () => {
    expect(job(deploy, 'keepalive')).toContain('actions: write')
    expect(deploy.match(/actions: write/g)).toHaveLength(1)
  })
  it('grants pages and id-token write only in deploy', () => {
    expect(job(deploy, 'deploy')).toContain('pages: write')
    expect(job(deploy, 'deploy')).toContain('id-token: write')
    expect(deploy.match(/pages: write/g)).toHaveLength(1)
    expect(deploy.match(/id-token: write/g)).toHaveLength(1)
  })
  it('keepalive runs on schedule and needs nothing', () => {
    const k = job(deploy, 'keepalive')
    expect(k).toContain("github.event_name == 'schedule'")
    expect(k).not.toContain('needs:')
    expect(k).not.toContain('checkout')
  })
  it('does not use npx tsx', () => {
    expect(deploy).not.toContain('npx tsx')
  })

  // A failed pin refresh must not stop a push deploy. The daily run
  // still fails, so it alerts.
  describe('fetch pinned repos step', () => {
    const step = deploy.match(
      /- name: Fetch pinned repos\n(?:(?!\s*- name:).*\n?)*/,
    )?.[0] ?? ''
    it('continues on error except on schedule', () => {
      expect(step).toContain(
        "continue-on-error: ${{ github.event_name != 'schedule' }}",
      )
      expect(step).toContain('run: node scripts/fetch-pinned.ts')
    })
    it('is the only continue-on-error key', () => {
      expect(deploy.match(/^\s*continue-on-error:/gm)).toHaveLength(1)
    })
    it('runs before Build', () => {
      const d = job(deploy, 'deploy')
      const fetch = d.indexOf('- name: Fetch pinned repos')
      expect(fetch).toBeGreaterThan(-1)
      expect(fetch).toBeLessThan(d.indexOf('- name: Build'))
    })
    it('has no job-level if that could skip a step', () => {
      expect(job(deploy, 'deploy')).not.toMatch(/^\s*if:/m)
    })
  })
})

describe('action pins', () => {
  it.each([
    ['ci.yml', ci],
    ['deploy.yml', deploy],
  ])('%s pins third-party actions to a 40-char SHA', (_n, src) => {
    // "owner/action@<sha> # vX.Y.Z" is the shape Dependabot rewrites.
    const uses = [...src.matchAll(/^\s*(?:- )?uses: (.+)$/gm)].map(
      (m) => m[1],
    )
    for (const u of uses.filter((x) => !x.startsWith('./'))) {
      expect(u).toMatch(/^[\w.-]+\/[\w./-]+@[0-9a-f]{40} # v[\d.]+$/)
    }
  })
})

describe('dependabot.yml', () => {
  const dep = read('.github/dependabot.yml')
  // Text of one ecosystem entry: up to the next "- package-ecosystem:".
  const entry = (eco: string) => {
    const re = new RegExp(
      `- package-ecosystem: ${eco}\\n(?:(?!\\s*- package-ecosystem:).*\\n?)*`,
    )
    const m = dep.match(re)
    return m ? m[0] : ''
  }
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const npm = entry('npm')

  it('has an npm entry', () => expect(npm).not.toBe(''))
  it.each([
    ['typescript', '>=7'],
    ['@types/node', '>=25'],
  ])('npm entry holds back %s %s with a comment', (name, range) => {
    const re = new RegExp(
      `^\\s*#.*\\n\\s*- dependency-name: "?${esc(name)}"?\\n` +
        `\\s*versions: \\["${esc(range)}"\\]`,
      'm',
    )
    expect(npm).toMatch(re)
  })
  it('npm entry has exactly two dependency-name lines', () => {
    expect(npm.match(/dependency-name:/g)).toHaveLength(2)
  })
  it('github-actions entry has no ignore list', () => {
    expect(entry('github-actions')).not.toContain('ignore:')
  })
})
