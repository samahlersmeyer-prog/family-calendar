## Skills (check these first)
This repo ships skills in `.claude/skills/` (brainstorming executing-plans impeccable ponytail ponytail-audit ponytail-review security-audit systematic-debugging verification-before-completion writing-plans ). Before starting a task, check which apply, read that SKILL.md, and follow it.
- **ponytail** — every coding task: smallest change that fully works; reuse what's already here. `ponytail-review` / `ponytail-audit` to trim bloat.
- **brainstorming → writing-plans → executing-plans** — new features or anything bigger than a quick fix.
- **systematic-debugging** — any bug: find the root cause before changing code.
- **verification-before-completion** — test it before calling it done.
- **impeccable** — any UI work: new screens, polish, `/impeccable audit`. Prefer it over frontend-design.
- **security-audit** — before handing the app to anyone, before launches, and after adding logins, firestore.rules, Apps Script endpoints or anything storing people's data. This repo only.

## Model routing
The main session runs on Sonnet (`.claude/settings.json`). Hand work to the subagents in `.claude/agents/`:
- Searching, reading, lookups → **scout** (Haiku)
- Building and fixing → **builder** (Sonnet)
- Design, mystery bugs, auth/payments/security → **architect** (Opus) first, then **builder**
