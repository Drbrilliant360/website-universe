# Website Universe

A skill for AI coding agents that designs and builds websites which do not look generated, and which behave properly when people use them.

It works in six phases:

1. **Identify the nature of the site** — 19 site types (landing page, SaaS, dashboard, e-commerce, portfolio, fintech, restaurant, nonprofit and more), each with its pages, components, signature interactions and tools.
2. **Commit to a design direction** — a six-line brief checked against a list of AI-slop tells.
3. **Build the system** — a Coolors-style palette method, typography, spacing, and Hugeicons as the one icon family.
4. **Compose pages and components** — every component with its hover, focus, loading, empty and error states.
5. **Motion** — recipes for hover, press, scroll, text reveals, page transitions and cursor effects.
6. **A 10-point quality gate** — button feedback, loading states, progress, success, errors, validation, consistency, responsive, navigation, duplicate-action prevention.

The design guidance is paraphrased from widely read UI/UX books (Refactoring UI, Practical UI, Don't Make Me Think, The Design of Everyday Things and others). It does not reproduce their text; read the books.

## Install

### Claude Code (plugin marketplace)

```bash
/plugin marketplace add YOUR_GITHUB_USERNAME/website-universe
```

```bash
/plugin install website-universe@website-universe
```

### Claude Code (manual)

Copy `skills/website-universe` into `~/.claude/skills/` (all projects) or `.claude/skills/` (one project).

### claude.ai and the Claude desktop app

Download `website-universe.skill` from the Releases page and upload it where you manage skills.

### Other agents

The skill is plain Markdown plus four Node scripts. Any agent that reads the Agent Skills format (a folder with a `SKILL.md`) can use `skills/website-universe` as it is.

## What is inside

```
skills/website-universe/
├── SKILL.md                 the six-phase workflow
├── references/              site types, anti-slop, principles, color, typography,
│                            components, motion, icons, checkpoints, inspiration
└── scripts/
    ├── palette.mjs          seed colors → scales, contrast report, Coolors link
    ├── hugeicon.mjs         inline Hugeicons SVG for plain-HTML sites
    ├── audit.mjs            text scan for slop tells and the 10 checkpoints
    └── verify.mjs           browser checks at four widths (needs Playwright)
```

Scripts need Node 18 or later. `hugeicon.mjs` needs `@hugeicons/core-free-icons` installed in the working folder; `verify.mjs` needs Playwright.

## Third parties

Hugeicons and Coolors are separate products with their own terms; this project is not affiliated with them or with any book or site it mentions.

## License

MIT
