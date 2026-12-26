---
title: Agentic Dev
audience: developers
prerequite: git
goal: teach developer to move from inline autocomplete to delegate all the coding task to coding agent end to end.
---
# The SDLC

<svg style="display: block; height: 360px; margin: 0 auto" viewBox="0 0 360 360" role="img" aria-label="SDLC cycle: Scope, Setup, Implement, Test, Review, Deploy, then back to Scope">
  <defs>
    <marker id="sdlc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
    </marker>
  </defs>
  <g fill="none" stroke="currentColor" stroke-width="2" marker-end="url(#sdlc-arrow)">
    <path d="M 216 42 Q 259 53 278 82" />
    <path d="M 304 120 Q 320 151 312 167" />
    <path d="M 301 200 Q 293 240 270 258" />
    <path d="M 239 284 Q 220 298 210 301" />
    <path d="M 162 306 Q 123 300 101 278" />
    <path d="M 72 250 Q 48 220 48 200" />
    <path d="M 48 166 Q 43 127 62 105" />
    <path d="M 88 80 Q 116 50 143 43" />
  </g>
  <g text-anchor="middle" dominant-baseline="middle" fill="currentColor">
    <text x="180" y="38" style="font-size: 16px">Scope</text>
    <text x="290" y="100" style="font-size: 16px">Setup</text>
    <text x="300" y="185" style="font-size: 16px; font-weight: bold; fill: #e87920">Implement</text>
    <text x="252" y="273" style="font-size: 16px">Test</text>
    <text x="180" y="315" style="font-size: 16px">Review</text>
    <text x="78" y="265" style="font-size: 16px">Deploy</text>
  </g>
</svg>

<!--
Every project goes through some version of this software development life cycle.
We scope the work, set up the environment, implement the change, test it, review it, and deploy it.
-->

---

# Where AI fits today

| Stage | Activity |
| --- | --- |
| Scope | Define requirements and break down work |
| Setup | Prepare codebase, environment, and tools |
| **Implement** | **Write code, ask questions, and debug — mostly where AI helps today** |
| Test | Verify behavior and catch regressions |
| Review | Check requirements, quality, and evidence |
| Deploy | Release and validate in production |

<!--
Today, many developers use AI mainly during implementation: asking questions, debugging, or handing off part of the coding task.
The rest of the lifecycle is still largely driven by humans. We'll explore how to delegate more of that work end to end.
-->

---

## Scope
### Horizontal slice
- Frontend
- Backend
When to apply: Early stage of the project

### Vertical slice
- login
- new feature end to end
When to apply: After all components wired up, and testing framework applied

---
## Setup
### Human
1. Source code
2. .env
3. External services (db, redis, payment gateway)
4. Formater, linter
5. Git hook
	- precommit - typecheck, formatter, linter

### AI
- Worktree
	- port conflicts
- DB seed (reset, rerun)
	- minimal (first admin account)
	- qa data (cover all variety)

---
## Implement - AI

---
## Test
- unit test
- integration test
- e2e test

---

## Review
### Match user requirement
### Code standard
- formatter
- linter
- typecheck
### Evidence

---
## Deploy

- CICD
- PR preview
- UAT
- Prod
---


What AI can't do? 
YET

Precise Layout





