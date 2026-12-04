# 0001 – Markdown guidelines are the source; agents get a generated index

Status: accepted · 2026-12-02

## Context
The brand must serve people (guide site), developers and agents from one place. Alternatives were the site as source (agents depend on the network, rules hard to review) and an MCP brand server (a service to run, unjustified at community scale).

## Decision
- `guidelines/*.md`, one topic per file with required frontmatter (`title`, `summary`, `audience`, `status`), are the single source of brand content.
- The Starlight site reads them directly; it never copies them.
- `skills/neverrest-brand/SKILL.md` is a short index generated from frontmatter `summary`. Agents load the index and open only the files a task needs; they never store brand content in memory.

## Consequences
- Editing the brand needs Git (issue or pull request).
- The skill index can't drift: `mise run lint` fails when it's stale.
