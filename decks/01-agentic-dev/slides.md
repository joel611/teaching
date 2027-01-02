---
title: Agentic Dev
audience: developers
prerequisite: git
goal: teach developer to move from inline autocomplete to delegate all the coding task to coding agent end to end.
fonts:
  sans: IBM Plex Sans
  mono: JetBrains Mono
---

# Agentic Dev

Move from inline autocomplete to delegating the coding end to end.

Prerequisite: git

<!--
This deck is for developers who already use git. The goal is to move from inline autocomplete to handing the coding task to a coding agent, end to end.
-->

---

# Agenda

1. <Link to="sdlc">The SDLC</Link> — the cycle stays the same
2. <Link to="history">From autocomplete to agents</Link> — how the human's job moved
3. <Link to="today">Where AI fits today</Link> — and this deck's target state
4. <Link to="loop">The agent does the coding; you approve the PR</Link>
5. <Link to="scope">Scope, Setup, Implement, Test, Prove, Review, Deploy</Link>
6. <Link to="vdd">Verification-Driven Development</Link> — proof ships with the change
7. <Link to="close">What AI can't do? YET</Link>

<!--
Start with the lifecycle, then the history from autocomplete to agents. After the target loop, walk each stage. After Prove it works, name Verification-Driven Development: every change ships with proof produced while it is built. Close on precise layout, which still needs a human eye.
-->

---
routeAlias: sdlc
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
In agentic development the cycle stays the same. What changes is who does each step, and where the human has to step in.
-->

---
routeAlias: history
---

# From autocomplete to agents

- **2021 Autocomplete:** Copilot suggests "whole lines or entire functions" as you type.
- **2022–23 Chat:** ask, get an explanation, paste the code yourself.
- **2024–25 Agents:** give a task; the agent edits files, runs tests and linters, and opens a PR for review.
- Your role moves from typing → asking → defining and approving.

<!--
Walk the timeline. In June 2021 GitHub introduced Copilot as an AI pair programmer that suggested whole lines or entire functions while you typed. ChatGPT in November 2022, then Copilot Chat in March 2023, made the interaction conversational: you asked, got an explanation, and still ran and applied the code yourself.

From 2024 the tools became agents. Cursor's agent could pick context, use the terminal, and read linter errors. Claude Code in February 2025 let developers delegate substantial engineering tasks from the terminal. OpenAI Codex in May 2025 ran in a sandbox, edited files, ran tests, linters and type checkers, and proposed pull requests. GitHub Copilot's coding agent, generally available in September 2025, opens a draft PR, works in the background, and requests a review when done.

This deck's goal is that last step: delegating the coding end to end. The human defines the task and approves the result.
-->

---
routeAlias: today
zoom: 0.84
---

# Where AI fits today

**Agentic-native**, in this deck: the agent carries the coding end to end, and the human scopes, verifies, and approves. That is this deck's target state.

| Stage | Today | Agentic-native (this deck) |
| --- | --- | --- |
| Scope | Define requirements and break down work | Agent drafts spec and tickets; human decides |
| Setup | Prepare codebase, environment, and tools | Agent uses worktrees and seeds |
| **Implement** | **Write code, ask questions, and debug — mostly where AI helps today** | **Agent writes most of the code** |
| Test | Verify behavior and catch regressions | Agent runs tests, fixes, and repeats |
| Review | Check requirements, quality, and evidence | Agent prepares evidence and answers comments |
| Deploy | Release and validate in production | CI runs; human approves the release |

<!--
Today, many developers use AI mainly during implementation: asking questions, debugging, or handing off part of the coding task.
The rest of the lifecycle is still largely driven by humans. We'll explore how to delegate more of that work end to end.

The right-hand column is this deck's target state. "Agentic-native" here is our name for that state: the agent carries the coding end to end, and the human scopes, verifies, and approves. This deck defines the phrase in its own words.
-->

---
routeAlias: loop
---

# The agent does the coding; you approve the PR

In this deck, the agent takes on **about 90%** of the coding. That is Joel's framing of the shift, not a measured statistic.

- Agent loop: implement → test → fix → repeat.
- Agent opens a PR and attaches evidence.
- ⏸ The work waits for a human to review and approve.
- Review comments go back to the agent.

<!--
About 90% of the coding is the deck's framing of how much the agent takes on, not a measured statistic. No source we used gives that figure.

The agent's loop is implement, test, fix, and test again, without the human watching. Verification is often the step that waits on a human: pstack's verify-and-ship guide says that if you skip it, running more agents only gets you more unchecked work. Copilot's coding agent requests a review when it is done. Review comments go back to the agent, which fixes and asks again. The human's main job moves to the two ends: scoping before, and approving the PR after.
-->

---
routeAlias: scope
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

- A vertical slice cuts a narrow but complete path through every layer, so a finished slice is demoable or verifiable on its own.

<!--
Early on, a horizontal slice wires frontend and backend. After the components and the testing framework are in place, a vertical slice such as login or a new feature end to end is the unit an agent can finish.

Matt Pocock's to-tickets skill defines a vertical slice as a narrow but complete path through every layer: schema, API, UI, tests. A completed slice is demoable or verifiable on its own. That is why a vertical slice fits after the testing framework is applied: the human can approve it from evidence. His tdd skill warns against writing all tests first and then all implementation.

Optional: break work into tickets that are each demoable or verifiable. If the request is still fuzzy, have the agent ask detailed questions before it starts.
-->

---
zoom: 0.92
---

## Setup
### Human
1. Source code
2. `.env`
3. External services (db, redis, payment gateway)
4. Formater, linter
5. Git hook
	- precommit - typecheck, formatter, linter
6. Agent instructions file (AGENTS.md): how to run, test, and follow project standards.

### AI
- Worktree
	- port conflicts
- DB seed (reset, rerun)
	- minimal (first admin account)
	- qa data (cover all variety)
- Verification setup: a scripted way for the agent to launch and drive the app

<!--
The human still prepares the repo, env, and checks. Formatter, linter, and typecheck in the precommit hook are deterministic gates: every agent run has to pass them. Put how to run, test, and follow project standards in AGENTS.md so the agent can follow the same commands.

On the AI side, a worktree keeps parallel tickets from colliding, and seeds make the database resettable. pstack asks for a repeatable setup: seeded data, test users, and one command that brings the environment up the same way every time. Verification setup is a scripted way for the agent to launch and drive the app. Worktree port conflicts matter here too: two instances may need to run side by side.
-->

---
routeAlias: implement
---

## Implement - AI

- Give the agent a ticket or spec, plus what "done" means.
- The agent works in its own worktree or branch.
- It writes code test-first: failing test → code → pass, one vertical slice at a time.
- It runs typecheck, linters and tests as it goes, and fixes its own errors.
- It commits, then reviews its own diff against the standards and the spec.
- It opens a PR with evidence.

Skills: [mattpocock/skills](https://github.com/mattpocock/skills) (`implement`, `tdd`, `code-review`)

<!--
The agent is not just generating code. It is running a loop of change, check, and fix. The quality of that loop depends on the checks set up in Setup and Test.

Matt Pocock's implement skill says to call tdd before changing behaviour, run typechecking and single test files regularly, run the full suite at the end, commit, then code-review. His tdd skill is red before green, one slice at a time. implement-spec gives each ticket a fresh implementer in its own worktree on its own branch, then a draft PR. Cursor's agent reads linter errors to fix issues. Codex runs test harnesses, linters, and type checkers. pstack says to put what done means in the first prompt.
-->

---
routeAlias: test
---

## Test
- unit test
- integration test
- e2e test

- Tests are feedback for the agent while it works.
- Tests are evidence for the human at review.
- Test behavior, not implementation.
- E2E checks the real user path; unit tests alone can miss a broken flow.

<!--
Order the three kinds from fast and narrow (unit) to slow and realistic (e2e). The more realistic the check, the more it tells the reviewer.

Tests do two jobs. For the agent, they are fast feedback while it codes, so it can fix its own mistakes before opening the PR. For the human, passing tests are evidence at review. Matt Pocock's README says that without feedback on how the code actually runs, the agent is flying blind, and that a red-green-refactor loop is critical. His tdd skill and pstack both say tests verify behavior through public interfaces, not implementation details.

Unit tests alone can miss a broken flow. Anthropic reported agents marking a feature complete after unit tests or curl against a development server, while the feature still failed end to end. AWS frontier teams shift testing left so agents can run integration tests locally and self-correct before the pipeline.
-->

---
routeAlias: prove
---

# Prove it works: evidence a reviewer can check

- Check the real thing: run the feature, read the value, inspect the diff.
- "It compiles" is not evidence.
- Show before and after: failing test then passing test, screenshots, video.
- For UI changes: capture the changed screen or flow and attach it to the PR.

Skills: pstack *Prove It Works*; [joel611/skills](https://github.com/joel611/skills) `visual-evidence`

<!--
This slide bridges Test and Review. pstack's Prove It Works principle: verify every output by checking the real thing directly. Proxies such as file mtimes, self-reports, cached output, or "it compiles" do not count. Script the check when you can.

Ask for proof as an artifact you can inspect yourself: the failing test and then the passing one, a before-and-after video, the trace, the screenshot. An artifact beats a plausible explanation, because you can challenge it without replaying the whole run.

Matt Pocock's pr skill puts Evidence in the PR body: screenshots are S-tier; test results and console output are A-tier. Joel's visual-evidence skill in joel611/skills: capture the changed screens or flows, seed data that exercises the change, record video when a still cannot prove the flow, and for a bug fix or visual change capture the same view on the base branch as a labeled before/after pair. Check every file before you share it.

The next three slides name this practice Verification-Driven Development.
-->

---
routeAlias: vdd
---

# Verification-Driven Development

Every change ships with proof that it behaves as intended. The proof is produced while the change is being built.

- Code generation got cheap. Reviewing the result did not.
- The change is done when that proof exists and can be rerun.
- A spec says what should be built. Verification says whether it was.

<!--
This deck uses the recent AI-coding sense of the name. Shiplight's glossary (14 Jul 2026) defines verification-driven development as "a methodology where every change ships with automatically-generated proof that it behaves correctly, produced as a byproduct of building rather than a separate QA phase." TestMu AI (updated 18 Nov 2026) uses the same idea: every change ships with executable evidence that it behaves as intended, produced while the change is being made. TestMu also notes why the name returned: code generation got cheap and reviewing it did not.

The same name is older. TestMu lists three senses: formal verification in safety-critical engineering, concurrent unit testing, and the recent AI-codegen usage. Informal Systems' "Verification-Driven Development: An Informal Guide" uses the formal-methods sense for distributed and concurrent systems, with verification going hand in hand with design. This deck stays with the AI-coding sense.

TestMu: "A specification says what should be built; verification says whether it was." Eleanor Berger and Hugo Bowne-Anderson's Maven lesson "Verification-Driven Development" says to shift effort toward verification, combine agentic review, tests, and visual checks, and verify factory-scale work instead of reading every line. Hugo Bowne-Anderson wrote on X on 29 Dec 2026: "spec-driven development is dead. long live verification-driven development." That is his slogan. This deck still gives the agent a ticket or spec, plus what done means, and adds the requirement that the change arrive with proof.

Nearby writing uses other titles for a related idea. Addy Osmani's "Agentic Verification" (14 Oct 2026) says the bottleneck has moved from writing code to knowing it is correct. ODSC's "Verification-Driven Agentic Workflows" (7 Dec 2026) asks teams to define verification criteria and let the agent iterate until they are met.
-->

---
routeAlias: vdd-loop
zoom: 0.92
---

# The verification loop

1. Describe the change as intended behavior.
2. The agent implements it.
3. In the same session, the agent checks the running app.
4. Capture that check as a rerunnable test, written from the intent.
5. Ship the test with the change, so the pull request carries the proof.
6. Later changes rerun the same test.

A verification that ran once and left no artifact is a demo.

A test written first still counts: failing test, then the code, then the pass.

<!--
Shiplight and TestMu both present this six-step loop. Shiplight: describe the change as intended behavior; the agent implements it; in the same session the agent verifies by exercising the real application, not by asserting on its own diff; capture a durable, re-runnable test written from intent; that test travels with the change into the pull request, so the reviewer sees proof, not a promise; on later changes the same test re-runs. TestMu: "a verification that happened once and left no artifact is a demo."

TestMu compares this with TDD: TDD writes the test first to drive design, by a human, at unit level. Verification-driven development asks whether proof exists per change, whoever produced it. This deck keeps the Implement slide's test-first loop: failing test, then code, then pass, one vertical slice at a time. A test written first is still the proof that ships with the change.

jostelzer/verification_driven_development is a skill that makes the agent earn "done": checks planned up front as criterion, command, and pass signal; every check seen failing once; closeout reports raw output plus a one-line reading. Terminal states are VERIFIED, READY FOR HUMAN VERIFICATION, or BLOCKED. Zachary Levonian's 7 Jan 2026 write-up of Doll's process keeps the human focused on the interface and the integration tests, with a separate model critiquing the codebase.
-->

---
routeAlias: vdd-contrast
zoom: 0.90
---

# Proof with the change

| Practice | When proof appears | What review can check |
| --- | --- | --- |
| Test-after | After the code, if there is time | Often the code alone |
| Review-only | Inferred from reading the diff | The source |
| Verification-driven | While building, with the change | The diff and a check that can fail |

This deck already asks for that proof:

- **Test** — tests are feedback for the agent and evidence for the human.
- **Prove it works** — check the real thing; show before and after.
- **Review** — the human judges the evidence, then approves or sends it back.

<!--
Shiplight's glossary contrasts the three practices. Test-after treats verification as a step that follows building, so the proof lags and often never arrives. Review-only leans on a human reading the diff; reading that a form submits is different from watching it submit, and that gap grows when the author was an agent. Verification-driven development makes the proof a byproduct of building.

Connect this table to the slides just taught. Test: tests are feedback for the agent while it works, and evidence for the human at review; test behavior, not implementation. Prove it works: check the real thing; "it compiles" is not evidence; show before and after. Review: the human approves, or comments and sends the work back to the agent.

The human gate still matters. TestMu: the proof is generated by the thing being proved, so an agent that misread the requirement can write code and a check that share the misreading. Review asks whether the assertion tests behavior. Verification asks whether the change matches the stated intent. Validation, whether that intent was the right one, stays a human product judgment.

Shiplight's longer definition also asks that a check assert the outcome, that it has been seen failing, and that a later repair arrive as a reviewable diff.
-->

---
routeAlias: review
---

## Review
### Match user requirement
- Spec review: missing, extra, or wrong behavior.
### Code standard
- formatter
- linter
- typecheck
- Standards review: conventions, plus what formatter, linter and typecheck already enforce.
### Evidence
- before/after screenshots or video, test output
- Human decision: approve, or comment and send back to the agent.

<!--
This is the approval gate from the loop slide. The reviewer's job is to judge the evidence, not to re-do the work.

Matt Pocock's code-review skill uses two axes. Standards: does it follow the repo's coding standards. Spec: does it faithfully implement the originating issue. Code that follows every standard but implements the wrong thing is a Standards pass and a Spec fail. Match user requirement is that Spec review. Code standard is the Standards review, on top of formatter, linter, and typecheck.

Evidence is before/after screenshots or video, plus test output, from visual-evidence and the pr skill. Copilot's coding agent lets you request changes by commenting on the PR; those comments go back to the agent. Anything the human keeps catching at review should become an automated check, so the next PR arrives already checked.
-->

---
routeAlias: deploy
---

## Deploy

- CICD
- PR preview
- UAT
- Prod

PR preview gives the reviewer a running version to check. UAT is another human check, this time by the user.

<!--
CI/CD runs the same checks the agent already ran. PR preview lets the reviewer open a running version, not only read the diff. UAT is a human check by the user, after the code review gate. Production is the release.

The human still approves. The agent does not merge on its own.
-->

---
routeAlias: close
layout: center
class: text-center
---

What AI can't do?<br>
YET

Precise Layout

<!--
Layout is judged by eye, so screenshots and before/after captures are the evidence a human uses to check it. visual-evidence: capture the changed screen, and for a visual change share a labeled before/after pair. Passing tests do not replace that look.
-->
