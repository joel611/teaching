import type { Op, Step } from './git-graph'

export type Sync = 'rebase' | 'merge'

/** Step where the branch catches up with main, the first one that depends on `Sync`. */
export const SYNC_STEP = 4

const T101 = 'ticket/101-login'
const T102 = 'ticket/102-api'
const T103 = 'ticket/103-ui'

const CI: Op = { t: 'pipe', b: T101, pipe: 'CI', color: 'rel', label: 'PR checks' }
const STAGING: Op = { t: 'pipe', b: 'main', pipe: 'Staging/UAT', color: 'uat', label: 'deploy' }

const rebaseStep: Step = {
  title: 'Rebase onto main and fix the conflict',
  text: 'Rebase replays B and C on top of X as B′ and C′. Fix the conflict here, in the branch.',
  note: '<code>--force-with-lease</code> is safe on a branch one agent owns.',
  cmd: `git fetch origin\ngit rebase origin/main\n# on conflict: fix files, then\ngit add . && git rebase --continue\ngit push --force-with-lease -u origin ${T101}`,
  ops: [{ t: 'rebase', b: T101, onto: 'main', ids: ['B′', 'C′'], tag: 'conflict resolved' }, CI],
}

const mergeStep: Step = {
  title: 'Merge main into the branch (common mistake)',
  text: 'This adds a merge commit, MM, that brings X and the conflict fix into the ticket branch.',
  warn: 'The branch history now mixes in other work.',
  cmd: `git fetch origin\ngit merge origin/main\n# on conflict: fix files, then\ngit add . && git commit\ngit push -u origin ${T101}`,
  ops: [{ t: 'merge', from: 'main', into: T101, id: 'MM', tag: 'merge main', warn: true }, CI],
}

export function trunkSteps(sync: Sync): Step[] {
  const rebase = sync === 'rebase'
  return [
    {
      title: 'main is the only long-lived branch',
      text: 'It is always releasable.',
      ops: [{ t: 'commit', b: 'main', id: 'A', tag: 'always releasable' }],
    },
    {
      title: 'Give the agent a worktree and branch',
      text: 'Branch from the latest <code>main</code>. The agent works only in this folder.',
      cmd: `git worktree add -b ${T101} \\\n  ../worktrees/101 origin/main`,
      ops: [{ t: 'branch', name: T101, from: 'main' }],
    },
    {
      title: 'The agent finishes the feature',
      text: 'It commits B and C in its worktree.',
      ops: [{ t: 'commit', b: T101, id: 'B' }, { t: 'commit', b: T101, id: 'C', tag: 'feature done' }],
    },
    {
      title: 'Open the PR and find that main moved on',
      text: 'A teammate landed X, touching some of the same lines.',
      warn: 'The PR conflicts. Bring the branch up to date before review.',
      ops: [{ t: 'commit', b: 'main', id: 'X', tag: 'teammate lands' }, { t: 'tag', b: T101, tag: 'PR: conflicts', warn: true }],
    },
    rebase ? rebaseStep : mergeStep,
    {
      title: 'CI and review pass, then squash merge',
      text: `${rebase ? 'B′ and C′' : 'B, C and MM'} collapse into one commit, D. Dashed line: D holds the work, but not those commits as parents.`,
      warn: rebase ? undefined : 'Follow-up work on this branch will collide with <code>main</code> again.',
      cmd: '# In your Git host:\n# Squash and merge the PR into main',
      ops: [{ t: 'merge', from: T101, into: 'main', id: 'D', tag: '101', squash: true }, STAGING],
    },
    {
      title: 'Delete the branch and remove the worktree',
      text: 'The ticket is done.',
      warn: 'Never commit to this branch again. Follow-ups get a new branch from <code>main</code>.',
      cmd: `git worktree remove ../worktrees/101\ngit branch -D ${T101}\ngit push origin --delete ${T101}`,
      ops: [{ t: 'delete', b: T101 }],
    },
    {
      title: 'Tag the tested commit to release',
      text: 'D is already on staging/UAT. After acceptance, the tag triggers the production deploy, not the merge.',
      note: 'Roll back by redeploying the previous tag.',
      cmd: 'git switch main && git pull --ff-only\ngit tag -a v1.4.0 -m "Release 1.4.0"\ngit push origin v1.4.0',
      ops: [{ t: 'tag', b: 'main', tag: 'v1.4.0' }, { t: 'pipe', b: 'main', pipe: 'Production', color: 'main', label: 'deploy v1.4.0' }],
    },
    {
      title: 'Run many agents at once',
      text: 'Two more agents branch from the new <code>main</code>, each in its own worktree.',
      cmd: `git worktree add -b ${T102} \\\n  ../worktrees/102 origin/main\ngit worktree add -b ${T103} \\\n  ../worktrees/103 origin/main`,
      ops: [
        { t: 'branch', name: T102, from: 'main' },
        { t: 'commit', b: T102, id: 'E' },
        { t: 'branch', name: T103, from: 'main' },
        { t: 'commit', b: T103, id: 'G' },
      ],
    },
    {
      title: 'Each ticket lands when ready',
      text: '102 lands as F. 103 rebases onto F, then lands as H. <code>main</code> stays a straight line, one commit per ticket.',
      ops: [
        { t: 'merge', from: T102, into: 'main', id: 'F', tag: '102', squash: true },
        STAGING,
        { t: 'merge', from: T103, into: 'main', id: 'H', tag: '103', squash: true },
        STAGING,
        { t: 'delete', b: T102 },
        { t: 'delete', b: T103 },
      ],
    },
  ]
}
