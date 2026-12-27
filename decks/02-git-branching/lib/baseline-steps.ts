import type { Step } from './git-graph'

const T201 = 'ticket/201-auth'
const T202 = 'ticket/202-report'
const T203 = 'ticket/203-export'
const PROD = 'production'

export const baselineSteps: Step[] = [
  {
    title: 'Two environment branches deployed by CI',
    text: '<code>production</code> deploys to production, <code>uat</code> to UAT. Here <code>production</code> plays the role of <code>main</code>.',
    ops: [{ t: 'commit', b: PROD, id: 'P1', tag: 'deploys to prod' }, { t: 'branch', name: 'uat', from: PROD }],
  },
  {
    title: 'Three agents branch off and commit',
    text: 'One branch per ticket.',
    ops: [
      { t: 'branch', name: T201, from: PROD },
      { t: 'commit', b: T201, id: 'a1' },
      { t: 'commit', b: T201, id: 'a2' },
      { t: 'branch', name: T202, from: PROD },
      { t: 'commit', b: T202, id: 'b1' },
      { t: 'branch', name: T203, from: PROD },
      { t: 'commit', b: T203, id: 'c1' },
    ],
  },
  {
    title: 'Every ticket is merged into uat',
    text: 'Plain merges. CI deploys <code>uat</code> for client testing.',
    cmd: `git switch uat\ngit merge --no-ff ${T201}\ngit merge --no-ff ${T202}\ngit merge --no-ff ${T203}`,
    ops: [
      { t: 'merge', from: T201, into: 'uat', id: 'U1' },
      { t: 'merge', from: T202, into: 'uat', id: 'U2' },
      { t: 'merge', from: T203, into: 'uat', id: 'U3', tag: 'UAT' },
    ],
  },
  {
    title: 'A hotfix lands, so everything merges production in',
    text: 'Hotfix H ships. Every open ticket branch and <code>uat</code> merges it in: four merge commits with no work of their own.',
    warn: 'Each branch history now mixes production\'s work with the ticket\'s.',
    cmd: `git switch ${T201} && git merge production\n# and again for 202 and 203\ngit switch uat && git merge production`,
    ops: [
      { t: 'commit', b: PROD, id: 'H', tag: 'hotfix' },
      { t: 'merge', from: PROD, into: T201, id: 'm1', warn: true, tag: 'merge' },
      { t: 'merge', from: PROD, into: T202, id: 'm2', warn: true, tag: 'merge' },
      { t: 'merge', from: PROD, into: T203, id: 'm3', warn: true, tag: 'merge' },
      { t: 'merge', from: PROD, into: 'uat', id: 's1', warn: true, tag: 'sync' },
    ],
  },
  {
    title: 'The client approves 201 and 203, rejects 202',
    text: '<code>uat</code> already contains 202, so it cannot ship. Each approved ticket is merged straight into <code>production</code>, and conflicts are fixed there by hand.',
    warn: 'Production now holds merges and fixes that UAT never saw.',
    cmd: `git switch production\ngit merge --no-ff ${T201}\ngit merge --no-ff ${T203}`,
    ops: [
      { t: 'merge', from: T201, into: PROD, id: 'R1', warn: true, tag: '201' },
      { t: 'merge', from: T203, into: PROD, id: 'R2', warn: true, tag: '203' },
    ],
  },
  {
    title: 'uat has to be synced back',
    text: '<code>production</code> changed, so <code>uat</code> merges it back: another merge commit. <code>uat</code> still contains rejected 202.',
    cmd: 'git switch uat && git merge production',
    ops: [{ t: 'merge', from: PROD, into: 'uat', id: 's2', warn: true, tag: 'sync' }],
  },
  {
    title: 'Count the damage',
    text: '<code>production</code> has <strong>9 commits</strong> for 2 shipped tickets: 5 real changes and <strong>4 merge commits</strong>. <code>uat</code> adds 5 more merge commits.',
    warn: 'Reverting a ticket means reverting a merge, and rejected code stays in <code>uat</code>.',
    ops: [],
  },
]
