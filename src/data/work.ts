/**
 * Work Data
 *
 * Hackathons and featured projects shown in the Projects section.
 * Adding an entry means appending an object to the array below; no
 * JSX or style changes. Wrap the numbers worth noticing in a
 * highlight with `**double asterisks**` (see lib/emphasis.tsx).
 *
 * A `repoUrl` renders a "Code" link and removes the matching
 * repository from "Also on GitHub" (see lib/pins.ts). Leave it out
 * for work whose repository is not public.
 */

import type { Figure } from "./experience";

export interface Hackathon {
  /** Unique identifier, used as the React key */
  id: string;
  /** Finish, e.g. "2nd" */
  place: string;
  event: string;
  /** Date and field size, e.g. "Jan 2026, of 25 teams" */
  detail?: string;
  /** Name of what was built */
  project: string;
  text: string;
  repoUrl?: string;
}

export interface Featured {
  /** Unique identifier, used as the React key */
  id: string;
  title: string;
  /** One technology per item */
  stack: string[];
  period?: string;
  repoUrl?: string;
  highlights: string[];
  /** Optional lead number; its value is a bold run in `highlights` */
  figure?: Figure;
}

export const hackathons: Hackathon[] = [
  {
    id: "claude-code-hack-day",
    place: "2nd",
    event: "Claude Code Hack Day @ AWS",
    detail: "Jan 2026, of 25 teams",
    project: "SkepticScript",
    text:
      "A real-time speech fact-checker. As technical lead I owned " +
      "the orchestration of four microservices and built a JSON " +
      "Schema validation layer with Gemini so live transcription " +
      "could feed the verification engine without breaking the UI.",
    repoUrl: "https://github.com/IsMichaelHuang/live-fact-checker",
  },
  {
    id: "before-the-ballot",
    place: "2nd",
    event: "Before the Ballot",
    detail: "Jan 2026",
    project: "SkepticScript, rebuilt",
    text:
      "Rebuilt to counter election misinformation: Gemini search " +
      "grounding pulls live sources and flags contradictions as " +
      "claims are made. Shipped a fully working demo in a 5-hour " +
      "sprint.",
  },
  {
    id: "lovable-vapi",
    place: "2nd",
    event: "Lovable × Vapi",
    project: "CareLink",
    text:
      "Nurses log quick daily updates; families call a 24/7 AI " +
      "care assistant for real-time updates on a loved one or to " +
      "schedule a callback with a nurse.",
  },
];

export const featured: Featured[] = [
  {
    id: "better-wealth",
    figure: { value: "4,800+", unit: "Vitest tests" },
    title: "BetterWealth",
    stack: [
      "React 19",
      "TypeScript",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Plaid",
      "MCP",
      "Vitest",
    ],
    period: "May 2025 — Present",
    highlights: [
      "Built a full-stack personal finance app: budgets by " +
        "category, net worth, debt payoff, subscriptions, savings " +
        "goals and a card rewards picker",
      "Connected bank accounts through the Plaid API and migrated " +
        "the data layer from MongoDB to PostgreSQL, with per-user " +
        "authorization and zod input validation",
      "Built an MCP server with **12 read-only tools** so Claude " +
        "can answer questions about my own finances",
      "Self-hosted on a Raspberry Pi, with CodeQL scanning in CI " +
        "and **4,800+** Vitest tests across unit, integration and " +
        "UI suites",
    ],
  },
  {
    id: "second-brain",
    figure: { value: "300+", unit: "pytest tests" },
    title: "SecondBrain",
    stack: ["Python", "Claude Code", "Obsidian", "Git hooks", "pytest"],
    period: "Nov 2026 — Present",
    highlights: [
      "Built a personal knowledge base on Andrej Karpathy's " +
        "LLM-wiki idea: Claude writes and links the Obsidian " +
        "pages, and each fact links back to its source page",
      "Wrote a background worker that turns finished Claude Code " +
        "sessions into wiki commits, running each job in a " +
        "locked-down child process on its own branch for me to " +
        "review, never pushing",
      "Added a PreToolUse guard and git hooks that limit which " +
        "files the agent may read or write, backed by **300+** " +
        "pytest tests",
    ],
  },
  {
    id: "friend-crm",
    figure: { value: "500+", unit: "automated tests" },
    title: "FriendCRM",
    stack: [
      "React 19",
      "TypeScript",
      "Express",
      "PostgreSQL",
      "Raspberry Pi",
      "Tailscale",
    ],
    period: "Nov 2026 — Present",
    highlights: [
      "Built a web app that tracks the people I know and shows " +
        "how they connect on an interactive force-directed graph",
      "Self-hosted it on a Raspberry Pi behind Tailscale, with " +
        "systemd services, nightly database backups and an " +
        "encrypted off-site copy to Google Drive",
      "Covered the API, the UI and the backup scripts with " +
        "**500+** tests",
    ],
  },
  {
    id: "light-commands",
    title: 'Laser-Based Audio Injection ("Light Commands")',
    stack: ["Hardware security research", "Arduino", "3D printing"],
    period: "Jan 2025 — Jun 2025",
    highlights: [
      'Replicated the published "Light Commands" attack, ' +
        "engineering a portable device capable of injecting " +
        "malicious audio commands into MEMS microphones via " +
        "modulated laser light",
    ],
  },
];
