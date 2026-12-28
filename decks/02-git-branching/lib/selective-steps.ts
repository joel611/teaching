import type { Step } from './git-graph'

const T201 = 'ticket/201-auth'
const T202 = 'ticket/202-report'
const T203 = 'ticket/203-export'
const REL = 'release/2026-10-23'

export const selectiveSteps: Step[] = [
  {
    title: 'main is production',
    text: 'It only changes at a release.',
    ops: [{ t: 'commit', b: 'main', id: 'M1', tag: 'production' }],
  },
  {
    title: 'Three tickets, three worktrees',
    text: 'Each ticket branches from <code>main</code> and stays open until the release decision.',
    cmd: `git worktree add -b ${T201} \\\n  ../worktrees/201 origin/main\ngit worktree add -b ${T202} \\\n  ../worktrees/202 origin/main\ngit worktree add -b ${T203} \\\n  ../worktrees/203 origin/main`,
    ops: [
      { t: 'branch', name: T201, from: 'main' },
      { t: 'commit', b: T201, id: 'T1a' },
      { t: 'commit', b: T201, id: 'T1b' },
      { t: 'branch', name: T202, from: 'main' },
      { t: 'commit', b: T202, id: 'T2a' },
      { t: 'commit', b: T202, id: 'T2b' },
      { t: 'branch', name: T203, from: 'main' },
      { t: 'commit', b: T203, id: 'T3a' },
    ],
  },
  {
    title: 'Merge each ticket into uat',
    text: 'Plain merges are fine here: <code>uat</code> is disposable and never lands on <code>main</code>.',
    note: '201 and 203 edit the same line. Do not fix that in either ticket branch.',
    cmd: `git switch uat\ngit merge --no-ff ${T201}\ngit merge --no-ff ${T202}\ngit merge --no-ff ${T203}\ngit push origin uat`,
    ops: [
      { t: 'branch', name: 'uat', from: 'main' },
      { t: 'merge', from: T201, into: 'uat', id: 'U1' },
      { t: 'merge', from: T202, into: 'uat', id: 'U2' },
      { t: 'merge', from: T203, into: 'uat', id: 'U3', tag: 'UAT testing' },
    ],
  },
  {
    title: 'The client approves 201 and 203',
    text: 'Not this time: <strong>202</strong>, which stays open for a later release.',
    ops: [],
  },
  {
    title: 'Cut a release branch from main',
    text: 'Branch from <code>main</code>, not <code>uat</code>, so 202 stays out. Each approved ticket gets a PR into this branch.',
    cmd: `git fetch origin\ngit switch -c ${REL} origin/main\ngit push -u origin ${REL}`,
    ops: [{ t: 'branch', name: REL, from: 'main' }],
  },
  {
    title: 'PR 201 into the release branch, squash merge',
    text: 'CI and review run on the PR.',
    cmd: `# Open a PR: ${T201} → ${REL}\n# In your Git host: Squash and merge`,
    ops: [{ t: 'merge', from: T201, into: REL, id: 'R1', tag: '201', squash: true }],
  },
  {
    title: 'Rebase 203 onto the release branch',
    text: '<strong>Conflict</strong> with 201, already on the release branch. Fix the line once. CI tests the fix on the PR.',
    warn: 'Do not merge the release branch into the ticket.',
    cmd: `cd ../worktrees/203 && git fetch origin\ngit rebase origin/${REL}\n# CONFLICT in src/export.ts: fix it, then\ngit add src/export.ts && git rebase --continue\ngit push --force-with-lease`,
    ops: [{ t: 'rebase', b: T203, onto: REL, ids: ['T3a′'], tag: 'conflict resolved' }],
  },
  {
    title: 'PR 203 into the release branch, squash merge',
    text: 'CI and review run on the PR. The branch is already rebased, so it is clean.',
    cmd: `# Open a PR: ${T203} → ${REL}\n# In your Git host: Squash and merge`,
    ops: [{ t: 'merge', from: T203, into: REL, id: 'R2', tag: '203', squash: true }],
  },
  {
    title: 'One release PR to main, rebase and merge',
    text: '<code>main</code> gains <strong>2</strong> commits, one per ticket, and <strong>no merge commit</strong>.',
    warn: 'Do not squash this PR. It would collapse the 2 ticket commits into one.',
    cmd: `# Open a PR: ${REL} → main\n# In your Git host: Rebase and merge`,
    ops: [{ t: 'land', from: REL, into: 'main', tag: 'rebase and merge' }],
  },
  {
    title: 'Clean up and reset uat to main',
    text: 'Remove the shipped branches and worktrees. <code>uat</code> drops its old merges and starts again from the new <code>main</code>.',
    note: 'Only 202 is still open.',
    cmd: 'git worktree remove ../worktrees/201\ngit worktree remove ../worktrees/203\ngit fetch origin && git switch uat\ngit reset --hard origin/main\ngit push --force-with-lease origin uat',
    ops: [
      { t: 'delete', b: REL },
      { t: 'delete', b: T201 },
      { t: 'delete', b: T203 },
      { t: 'reset', b: 'uat', to: 'main', tag: 'reset' },
    ],
  },
  {
    title: 'Rebase 202 onto the new main',
    text: '202 was left out of the release, so it still sits on the old <code>main</code>. Rebase it to pick up 201 and 203.',
    cmd: 'cd ../worktrees/202 && git fetch origin\ngit rebase origin/main\ngit push --force-with-lease',
    ops: [{ t: 'rebase', b: T202, onto: 'main', ids: ['T2a′', 'T2b′'], tag: 'rebased' }],
  },
  {
    title: 'Merge 202 into uat',
    text: 'The next round starts. The client tests 202 on top of what is already in production.',
    cmd: `git switch uat\ngit merge --no-ff ${T202}\ngit push origin uat`,
    ops: [{ t: 'merge', from: T202, into: 'uat', id: 'U4', tag: 'UAT testing' }],
  },
]
