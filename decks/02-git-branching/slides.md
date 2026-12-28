---
title: Git Branching for Agents
fonts:
  sans: IBM Plex Sans
  mono: JetBrains Mono
layout: none
---

<Cover title="Git Branching for Agents" subtitle="How to land parallel work from many agents without a messy history" />

<!--
Several agents can finish tickets at the same time. The branching model decides whether that work lands cleanly.
-->

---
layout: none
---

<div class="git-lab agenda">
  <h1>Agenda</h1>
  <ol>
    <li><Link to="merge-methods">Four ways to land a branch</Link><p>What merge, fast-forward, rebase and squash do to the commit graph.</p></li>
    <li><Link to="baseline">The history most teams already have</Link><p>Two environment branches and plain merges, and what they cost.</p></li>
    <li><Link to="trunk">Trunk-based development</Link><p>For internal products that deploy several times a day.</p></li>
    <li><Link to="selective">Selective promotion</Link><p>For client work where only some tickets ship.</p></li>
    <li><Link to="quiz">Quiz</Link><p>15 questions on choosing a model and the next git step.</p></li>
  </ol>
</div>

<!--
First how each merge method works, then the problem, then two models that solve it, then a quiz. Each title links to its section.
-->

---
layout: none
routeAlias: merge-methods
---

<MergeMethodsLab />

<!--
Every strategy in this deck is built from these four operations. Watch what each one adds to main. Start with a merge: both branches have new commits.

[click] M has two parents, X and C. B and C keep their hashes, and main gains one extra commit.

[click] Now main has not moved since the branch started.

[click] No new commit. main moves forward to C, so both names point at the same commit.

[click] Back to the diverged case, this time with a rebase.

[click] B and C are replayed on X. B′ and C′ have the same changes and new hashes.

[click] A rebase alone does not change main. It makes the fast-forward possible again.

[click] Same diverged start, last method.

[click] S has one parent, X. Git does not record that S came from feature.
-->

---
layout: none
routeAlias: baseline
---

<BaselineLab />

<!--
Many teams deploy from two branches and use plain merges for everything. Step through it and count the merge commits.

[click] Three tickets, three agents, all from production.

[click] uat is the shared test branch, so all three tickets land there together.

[click] None of these four merges carry work of their own. Each PR gets harder to review.

[click] uat cannot be promoted because it contains 202. Any conflict between 201 and 203 is fixed on production, untested on uat.

[click] Both branches need syncing after every release.

[click] On production: P1, H, a1, a2 and c1 are real. m1, m3, R1 and R2 are merges. Trunk-based and selective promotion both give main one commit per ticket and no merge commits.
-->

---
layout: none
routeAlias: trunk
---

<TrunkLab />

<!--
Trunk-based development suits internal products that deploy several times a day. A ticket branch lives for hours, two days at most. Unfinished features sit behind feature flags.

[click] One worktree and one branch per ticket, so parallel agents cannot overwrite each other.

[click] The agent commits as often as it likes. These commits get squashed later.

[click] main keeps moving even when branches live for hours. CI does not run on a conflicting PR.

[click] The old line goes, B and C move onto X as B′ and C′, then a new line connects them. Under the hood they are new commits. The PR updates, the conflict clears and CI runs. Switch to "Merge" to show the common mistake, then switch back.

[click] The branch already sits on main and the conflict is settled, so the squash applies cleanly. main deploys to staging/UAT on every merge.

[click] After a squash merge, the branch's old commits are unrelated to main. New commits there bring shipped work back into the next PR.

[click] The tag, not the merge, triggers production. Never move or delete a pushed tag.

[click] Two more agents, two more worktrees, both from the new main.

[click] Short branches make the rebase trivial, so conflict risk stays low.
-->

---
layout: none
routeAlias: selective
---

<SelectiveLab />

<!--
For client work: one branch per ticket, testing on UAT, and the client may release only some tickets.

[click] These branches live for days, until the release decision.

[click] Fixing the 201/203 conflict in a ticket branch would pull in the other ticket's code. It is resolved later, on the way into the release branch, because both ship.

[click] 201 and 203 ship now. 202 waits for the next round.

[click] Always cut from the latest main.

[click] Order tickets by least conflict or by dependency.

[click] The conflict is fixed once, and main is untouched.

[click] The rebased PR is clean.

[click] Run CI and a UAT check on the release branch first: it is the first place the combined code exists. If main moved during the release, rebase the release branch onto it.

[click] Never reuse a release branch. uat is reset, not merged: the old merges go, and with them the rejected copy of 202.

[click] 202 was never merged to main, so its branch is still needed. Rebasing it now surfaces any conflict with 201 and 203 before UAT.

[click] uat now holds main plus 202, so the client tests what the next release would contain. From here the cycle repeats.
-->

---
layout: none
routeAlias: quiz
---

<Quiz />

<!--
Pick an answer to see why. The arrow keys move between questions, and the last click shows the score.
-->
