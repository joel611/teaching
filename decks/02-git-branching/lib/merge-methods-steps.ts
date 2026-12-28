import type { Op, Step } from './git-graph'

const FEATURE = 'feature'

const branched: Op[] = [
  { t: 'commit', b: 'main', id: 'A' },
  { t: 'branch', name: FEATURE, from: 'main' },
  { t: 'commit', b: FEATURE, id: 'B' },
  { t: 'commit', b: FEATURE, id: 'C' },
]
const diverged: Op[] = [...branched, { t: 'commit', b: 'main', id: 'X', tag: 'moved on' }]

export const mergeMethods: { name: string, steps: Step[] }[] = [
  {
    name: 'Merge',
    steps: [
      {
        title: 'Merge: both branches have new commits',
        text: '<code>feature</code> has B and C. <code>main</code> has gained X since the branch started.',
        ops: diverged,
      },
      {
        title: 'A merge commit joins the two histories',
        text: 'M has two parents, X and C. B and C stay as they are.',
        note: 'main gains B, C and M.',
        cmd: `git switch main\ngit merge ${FEATURE}`,
        ops: [{ t: 'merge', from: FEATURE, into: 'main', id: 'M', tag: '2 parents' }],
      },
    ],
  },
  {
    name: 'Fast-forward',
    steps: [
      {
        title: 'Fast-forward: main has not moved',
        text: '<code>main</code> is still at A, where the branch started. There is nothing to combine.',
        ops: branched,
      },
      {
        title: 'main moves forward to C',
        text: 'Git creates no commit. <code>main</code> and <code>feature</code> now point at the same commit.',
        note: 'main gains B and C, with the same hashes. <code>--ff-only</code> refuses if main has moved.',
        cmd: `git switch main\ngit merge --ff-only ${FEATURE}`,
        ops: [{ t: 'ff', from: FEATURE, into: 'main', tag: 'main = feature' }],
      },
    ],
  },
  {
    name: 'Rebase',
    steps: [
      {
        title: 'Rebase: both branches have new commits',
        text: '<code>main</code> has X, so it cannot fast-forward to C.',
        ops: diverged,
      },
      {
        title: 'Replay the branch on top of main',
        text: 'Git copies B and C onto X as B′ and C′. The changes are the same, the hashes are new.',
        note: 'main has not changed yet.',
        cmd: `git switch ${FEATURE}\ngit rebase main`,
        ops: [{ t: 'rebase', b: FEATURE, onto: 'main', ids: ['B′', 'C′'], tag: 'new hashes' }],
      },
      {
        title: 'Now main can fast-forward',
        text: 'The branch starts at the tip of <code>main</code>, so <code>main</code> moves forward to C′.',
        note: 'main gains B′ and C′ in a straight line, with no merge commit.',
        cmd: `git switch main\ngit merge --ff-only ${FEATURE}`,
        ops: [{ t: 'ff', from: FEATURE, into: 'main', tag: 'main = feature' }],
      },
    ],
  },
  {
    name: 'Squash',
    steps: [
      {
        title: 'Squash: both branches have new commits',
        text: 'The same start again. This time <code>main</code> gets one commit for the whole branch.',
        ops: diverged,
      },
      {
        title: 'The branch becomes one new commit',
        text: 'S holds the changes of B and C. Its only parent is X, so the dashed line is not in Git\'s history.',
        note: 'main gains S. Delete the branch afterwards, because Git does not see B and C as merged.',
        cmd: `git switch main\ngit merge --squash ${FEATURE}\ngit commit`,
        ops: [{ t: 'merge', from: FEATURE, into: 'main', id: 'S', tag: '1 parent', squash: true }],
      },
    ],
  },
]
