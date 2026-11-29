import { render, screen, within } from '@testing-library/react'
import Projects from './Projects'

vi.mock('../data/projects', () => ({
  projects: [
    // Alpha keeps tags so "renders no tags on the pins" stays meaningful.
    { id: 'a', title: 'Alpha', description: 'About alpha', tags: ['t'] },
    { id: 'b', title: 'Beta' },
    {
      id: 'r',
      title: 'ResumeBuilder',
      repoUrl: 'https://github.com/ismichaelhuang/resumebuilder/',
    },
    {
      id: 'f',
      title: 'FactChecker',
      repoUrl: 'https://github.com/ismichaelhuang/live-fact-checker',
    },
  ],
}))

const featuredLis: Record<string, string[]> = {
  BetterWealth: [
    'Built a full-stack personal finance app: budgets by ' +
      'category, net worth, debt payoff, subscriptions, savings ' +
      'goals and a card rewards picker',
    'Connected bank accounts through the Plaid API and migrated ' +
      'the data layer from MongoDB to PostgreSQL, with per-user ' +
      'authorization and zod input validation',
    'Built an MCP server with 12 read-only tools so Claude can ' +
      'answer questions about my own finances',
    'Self-hosted on a Raspberry Pi, with CodeQL scanning in CI ' +
      'and 4,800+ Vitest tests across unit, integration and UI ' +
      'suites',
  ],
  SecondBrain: [
    "Built a personal knowledge base on Andrej Karpathy's " +
      'LLM-wiki idea: Claude writes and links the Obsidian pages, ' +
      'and each fact links back to its source page',
    'Wrote a background worker that turns finished Claude Code ' +
      'sessions into wiki commits, running each job in a ' +
      'locked-down child process on its own branch for me to ' +
      'review, never pushing',
    'Added a PreToolUse guard and git hooks that limit which ' +
      'files the agent may read or write, backed by 300+ pytest ' +
      'tests',
  ],
  FriendCRM: [
    'Built a web app that tracks the people I know and shows how ' +
      'they connect on an interactive force-directed graph',
    'Self-hosted it on a Raspberry Pi behind Tailscale, with ' +
      'systemd services, nightly database backups and an ' +
      'encrypted off-site copy to Google Drive',
    'Covered the API, the UI and the backup scripts with 500+ ' +
      'tests',
  ],
  'Laser-Based Audio Injection ("Light Commands")': [
    'Replicated the published "Light Commands" attack, ' +
      'engineering a portable device capable of injecting ' +
      'malicious audio commands into MEMS microphones via ' +
      'modulated laser light',
  ],
}

const heads = () =>
  screen
    .getAllByRole('heading')
    .map((h) => [h.tagName, h.textContent])

describe('Projects', () => {
  it('orders headings: featured projects, also on GitHub', () => {
    render(<Projects />)
    expect(heads()[0]).toEqual(['H2', 'Projects'])
    const h3 = heads().filter(([t]) => t === 'H3').map(([, x]) => x)
    expect(h3).toEqual([
      'BetterWealth',
      'SecondBrain',
      'FriendCRM',
      'Laser-Based Audio Injection ("Light Commands")',
      'Also on GitHub',
    ])
    expect(screen.queryByText('Hackathons')).toBeNull()
  })

  it('renders each featured bullet as its literal text', () => {
    render(<Projects />)
    for (const [title, lines] of Object.entries(featuredLis)) {
      const row = screen
        .getByRole('heading', { level: 3, name: title })
        .closest('article')!
      // lists in a row: the stack, then the highlights
      const items = within(within(row).getAllByRole('list')[1])
        .getAllByRole('listitem')
      expect(items.map((li) => li.textContent)).toEqual(lines)
    }
  })

  it('bolds the numbers', () => {
    render(<Projects />)
    for (const t of ['4,800+', '12 read-only tools', '300+', '500+']) {
      const hit = screen
        .getAllByText(t)
        .filter((e) => e.tagName === 'STRONG')
      expect(hit).toHaveLength(1)
    }
  })

  it('links Code on no featured row', () => {
    render(<Projects />)
    for (const n of Object.keys(featuredLis)) {
      const row = screen
        .getByRole('heading', { name: n })
        .closest('article')!
      expect(within(row).queryByRole('link')).toBeNull()
    }
  })

  it('pins non-featured repositories, not hackathon ones', () => {
    render(<Projects />)
    const h4 = screen
      .getAllByRole('heading', { level: 4 })
      .map((h) => h.textContent)
    expect(h4).toContain('Alpha')
    expect(h4).toContain('Beta')
    expect(h4).toContain('ResumeBuilder')
    expect(h4).not.toContain('FactChecker')
  })

  it('renders a description only when one exists', () => {
    const { container } = render(<Projects />)
    const pinned = container.querySelector('#pinned')!
    expect(within(pinned as HTMLElement).getByText('About alpha'))
      .toBeInTheDocument()
    expect(pinned.querySelectorAll('p')).toHaveLength(1)
  })

  it('leads a row with its decorative figure when it has one', () => {
    render(<Projects />)
    const row = (n: string) =>
      screen.getByRole('heading', { name: n }).closest('article')!
    for (const n of ['BetterWealth', 'SecondBrain', 'FriendCRM']) {
      const first = row(n).firstElementChild!
      expect(first).toHaveAttribute('data-figure')
      expect(first).toHaveAttribute('aria-hidden', 'true')
    }
    const none = row('Laser-Based Audio Injection ("Light Commands")')
    expect(none.querySelector('[data-figure]')).toBeNull()
  })

  it('renders no tags on the pins', () => {
    const { container } = render(<Projects />)
    expect(container.querySelector('[data-pill]')).toBeNull()
    expect(screen.queryByText('t')).toBeNull()
  })
})
