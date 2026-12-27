import type { Op } from './git-graph'

export interface Question {
  text: string
  options: string[]
  /** Index of the right option. */
  answer: number
  why: string
  /** Scenario questions show a situation and its graph. */
  situation?: string
  graph?: Op[]
}

export const questions: Question[] = [
  {
    situation: 'Agent 1 finished ticket 101 and opened a PR to main. While it worked, a teammate landed X on main, touching some of the same lines. The PR shows a conflict.',
    graph: [
      { t: 'commit', b: 'main', id: 'A' },
      { t: 'branch', name: 'ticket/101-login', from: 'main' },
      { t: 'commit', b: 'ticket/101-login', id: 'B' },
      { t: 'commit', b: 'ticket/101-login', id: 'C', tag: 'PR: conflicts', warn: true },
      { t: 'commit', b: 'main', id: 'X', tag: 'teammate lands' },
    ],
    text: 'What is the next action?',
    options: [
      'Merge origin/main into the ticket branch and push',
      'Rebase onto origin/main, fix the conflict, then force push with lease',
      'Squash merge anyway and fix the conflict on main',
      'Delete the branch and have the agent start again',
    ],
    answer: 1,
    why: 'Rebase replays the ticket\'s commits on top of main so the PR holds only the ticket\'s changes. A merge commit mixes main\'s code into the PR, and a hand fix on main is untested.',
  },
  {
    text: 'An internal product deploys ten times a day. Which model fits?',
    options: [
      'Trunk-based development',
      'Selective promotion',
      'Git Flow with a long-lived develop branch',
    ],
    answer: 0,
    why: 'Frequent deploys, one owner and feature flags fit trunk-based.',
  },
  {
    text: 'A client tests five tickets on UAT and approves two for release. Which model fits?',
    options: [
      'Trunk-based development',
      'Selective promotion',
      'Either, there is no difference',
    ],
    answer: 1,
    why: 'The client choosing tickets after testing defines selective promotion.',
  },
  {
    situation: 'Tickets 102 and 103 ran in parallel. 102 was squash merged into main as F and its branch deleted. 103 is finished, but its PR now says the branch is out of date with main.',
    graph: [
      { t: 'commit', b: 'main', id: 'A' },
      { t: 'branch', name: 'ticket/102-api', from: 'main' },
      { t: 'commit', b: 'ticket/102-api', id: 'E' },
      { t: 'branch', name: 'ticket/103-ui', from: 'main' },
      { t: 'commit', b: 'ticket/103-ui', id: 'G', tag: 'feature done' },
      { t: 'merge', from: 'ticket/102-api', into: 'main', id: 'F', tag: 'staging/UAT', squash: true },
      { t: 'delete', b: 'ticket/102-api' },
    ],
    text: 'What is the next action?',
    options: [
      'Rebase ticket/103-ui onto origin/main, then let CI re-run on the PR',
      'Cherry-pick F into the 103 branch by hand',
      'Merge ticket/103-ui into main without updating it',
      'Reopen ticket/102-api and push to it again',
    ],
    answer: 0,
    why: 'Each ticket lands one at a time, so the next one rebases onto the new main. The rebase is trivial because branches are short, and main stays a straight line.',
  },
  {
    text: 'In trunk-based development, how do you merge a half-finished feature safely?',
    options: [
      'Keep the branch open for a month',
      'Hide it behind a feature flag',
      'Merge it into a develop branch',
    ],
    answer: 1,
    why: 'Flags let unfinished work land on main without being visible, so branches stay short.',
  },
  {
    text: 'Which branch does the final pull request target in selective promotion?',
    options: [
      'uat',
      'develop',
      'main, from the release branch',
    ],
    answer: 2,
    why: 'The final PR must land on main. It comes from release/YYYY-MM-DD.',
  },
  {
    situation: 'uat holds tickets 201, 202 and 203, all plain merged for testing. The client approved 201 and 203 and rejected 202. main is production.',
    graph: [
      { t: 'commit', b: 'main', id: 'M1', tag: 'production' },
      { t: 'branch', name: 'ticket/201-auth', from: 'main' },
      { t: 'commit', b: 'ticket/201-auth', id: 'T1a' },
      { t: 'branch', name: 'ticket/202-report', from: 'main' },
      { t: 'commit', b: 'ticket/202-report', id: 'T2a' },
      { t: 'branch', name: 'ticket/203-export', from: 'main' },
      { t: 'commit', b: 'ticket/203-export', id: 'T3a' },
      { t: 'branch', name: 'uat', from: 'main' },
      { t: 'merge', from: 'ticket/201-auth', into: 'uat', id: 'U1' },
      { t: 'merge', from: 'ticket/202-report', into: 'uat', id: 'U2' },
      { t: 'merge', from: 'ticket/203-export', into: 'uat', id: 'U3', tag: 'UAT' },
    ],
    text: 'What is the next action?',
    options: [
      'Merge uat into main',
      'Revert 202 on uat, then merge uat into main',
      'Cut a release branch from main and open a PR per approved ticket into it',
      'Open PRs for 201 and 203 straight to main',
    ],
    answer: 2,
    why: 'uat already contains 202, so it can never go to main. Branch from main so the rejected ticket stays out, and fix and test any conflict once on the release branch.',
  },
  {
    text: 'Why do approved tickets get PRs into a release branch instead of straight to main?',
    options: [
      'It makes the branches shorter-lived',
      'Conflicts between tickets are resolved, and the combination tested, before anything touches main',
      'It removes the need for CI',
    ],
    answer: 1,
    why: 'Straight-to-main PRs fix conflicts one by one on production. A release branch fixes and tests them once, first.',
  },
  {
    text: 'Which merge method should the final release → main PR use?',
    options: [
      'Squash and merge',
      'Rebase and merge',
      'Create a merge commit',
    ],
    answer: 1,
    why: 'Rebase and merge appends each ticket commit. Squash collapses them into one, and a merge commit adds noise.',
  },
  {
    situation: 'Release branch release/2026-10-23 already has 201 squashed in as R1. Ticket 203 edits the same line as 201, so its PR into the release branch shows a conflict.',
    graph: [
      { t: 'commit', b: 'main', id: 'M1', tag: 'production' },
      { t: 'branch', name: 'ticket/201-auth', from: 'main' },
      { t: 'commit', b: 'ticket/201-auth', id: 'T1a' },
      { t: 'branch', name: 'ticket/203-export', from: 'main' },
      { t: 'commit', b: 'ticket/203-export', id: 'T3a', tag: 'PR: conflicts', warn: true },
      { t: 'branch', name: 'release/2026-10-23', from: 'main' },
      { t: 'merge', from: 'ticket/201-auth', into: 'release/2026-10-23', id: 'R1', tag: '201', squash: true },
    ],
    text: 'What is the next action?',
    options: [
      'Merge ticket/201-auth into ticket/203-export',
      'Rebase ticket/203-export onto the release branch, fix the line once, force push with lease',
      'Squash merge the PR and fix the conflict on main later',
      'Merge the release branch into ticket/203-export',
    ],
    answer: 1,
    why: 'The conflict is fixed in the ticket branch by rebasing onto the release branch, and CI tests the fix on the PR. Merging tickets into each other would leak a rejected ticket\'s code. main is untouched.',
  },
  {
    text: 'A ticket\'s PR was squash-merged. The agent finds a bug in it. What now?',
    options: [
      'Commit the fix to the same branch and open another PR',
      'Create a new branch from the latest main and fix it there',
      'Merge main into the old branch first, then commit',
    ],
    answer: 1,
    why: 'A merged branch is finished. Its commits are unrelated to the squash commit, so reuse re-includes shipped work.',
  },
  {
    text: 'Two approved tickets edit the same line. Where is the conflict resolved?',
    options: [
      'Merge one ticket branch into the other',
      'In the PR into the release branch, by rebasing the ticket onto it',
      'Directly on main after the release PR',
    ],
    answer: 1,
    why: 'Ticket branches stay independent, so a rejected ticket never leaks into another. CI tests the fix on the release branch. A hand fix on main risks mistakes and untested code.',
  },
  {
    situation: 'The release PR was merged with Rebase and merge. main now has two new commits. The release branch and ticket branches are deleted, but uat still holds the merges from before the release.',
    graph: [
      { t: 'commit', b: 'main', id: 'M1' },
      { t: 'branch', name: 'ticket/201-auth', from: 'main' },
      { t: 'commit', b: 'ticket/201-auth', id: 'T1a' },
      { t: 'branch', name: 'ticket/203-export', from: 'main' },
      { t: 'commit', b: 'ticket/203-export', id: 'T3a' },
      { t: 'branch', name: 'uat', from: 'main' },
      { t: 'merge', from: 'ticket/201-auth', into: 'uat', id: 'U1' },
      { t: 'merge', from: 'ticket/203-export', into: 'uat', id: 'U2', tag: 'stale' },
      { t: 'branch', name: 'release/2026-10-23', from: 'main' },
      { t: 'merge', from: 'ticket/201-auth', into: 'release/2026-10-23', id: 'R1', squash: true },
      { t: 'merge', from: 'ticket/203-export', into: 'release/2026-10-23', id: 'R2', squash: true },
      { t: 'land', from: 'release/2026-10-23', into: 'main', tag: 'rebase and merge' },
      { t: 'delete', b: 'release/2026-10-23' },
      { t: 'delete', b: 'ticket/201-auth' },
      { t: 'delete', b: 'ticket/203-export' },
    ],
    text: 'What is the next action?',
    options: [
      'Leave uat as it is',
      'Merge main into uat',
      'Reset uat to origin/main and force push with lease',
      'Delete uat permanently',
    ],
    answer: 2,
    why: 'uat is disposable. Resetting it to main drops old merges and any rejected tickets, so the next cycle starts clean.',
  },
  {
    text: 'What is the main reason for one worktree per ticket?',
    options: [
      'Filesystem isolation, so parallel agents do not overwrite each other',
      'It makes git push faster',
      'It lets two agents share the same branch safely',
    ],
    answer: 0,
    why: 'Each worktree is its own folder with its own branch, all sharing one repository.',
  },
  {
    text: 'After a release in selective promotion, what should you do with uat?',
    options: [
      'Leave it so rejected tickets keep accumulating',
      'Reset or rebuild it from main',
      'Delete it permanently',
    ],
    answer: 1,
    why: 'Resetting uat stops rejected tickets from accumulating.',
  },
]
