import type { Step } from './git-graph'

export interface Scenario {
  /** Ids of the tickets the client approved, at least one. */
  approved: string[]
  /** 201 and 203 edit the same line. */
  conflict: boolean
  landing: 'release' | 'direct'
}

const TICKETS = [
  { id: '201', branch: 'ticket/201-auth', commits: ['T1a', 'T1b'] },
  { id: '202', branch: 'ticket/202-report', commits: ['T2a', 'T2b'] },
  { id: '203', branch: 'ticket/203-export', commits: ['T3a'] },
]
type Ticket = typeof TICKETS[number]

export const TICKET_IDS = TICKETS.map(t => t.id)

/** Step where the client picks. The steps after it depend on the scenario. */
export const DECISION_STEP = 3

const REL = 'release/2026-10-23'

const ids = (tickets: Ticket[]) => tickets.map(t => t.id).join(', ')
const commits = (n: number) => `<strong>${n}</strong> commit${n === 1 ? '' : 's'}`

export function selectiveSteps({ approved, conflict, landing }: Scenario): Step[] {
  const shipped = TICKETS.filter(t => approved.includes(t.id))
  const rejected = TICKETS.filter(t => !approved.includes(t.id))
  const clash = conflict && approved.includes('201') && approved.includes('203')

  const shared: Step[] = [
    {
      title: 'main is production',
      text: 'It only changes at a release.',
      ops: [{ t: 'commit', b: 'main', id: 'M1', tag: 'production' }],
    },
    {
      title: 'Three tickets, three worktrees',
      text: 'Each ticket branches from <code>main</code> and stays open until the release decision.',
      cmd: TICKETS.map(t => `git worktree add -b ${t.branch} \\\n  ../worktrees/${t.id} origin/main`).join('\n'),
      ops: TICKETS.flatMap(t => [
        { t: 'branch' as const, name: t.branch, from: 'main' },
        ...t.commits.map(id => ({ t: 'commit' as const, b: t.branch, id })),
      ]),
    },
    {
      title: 'Merge each ticket into uat',
      text: 'Plain merges are fine here: <code>uat</code> is disposable and never lands on <code>main</code>.',
      note: conflict ? '201 and 203 edit the same line. Do not fix that in either ticket branch.' : undefined,
      cmd: ['git switch uat', ...TICKETS.map(t => `git merge --no-ff ${t.branch}`), 'git push origin uat'].join('\n'),
      ops: [
        { t: 'branch', name: 'uat', from: 'main' },
        ...TICKETS.map((t, i) => ({ t: 'merge' as const, from: t.branch, into: 'uat', id: `U${i + 1}`, tag: i === 2 ? 'UAT testing' : undefined })),
      ],
    },
    {
      title: 'The client picks',
      text: `Approved: <strong>${ids(shipped)}</strong>. ${rejected.length ? `Not this time: <strong>${ids(rejected)}</strong>, which stays open for a later release.` : 'Everything ships.'}`,
      ops: [],
    },
  ]
  return [...shared, ...(landing === 'release' ? releaseSteps(shipped, rejected, clash) : directSteps(shipped, clash))]
}

function releaseSteps(shipped: Ticket[], rejected: Ticket[], clash: boolean): Step[] {
  return [
    {
      title: 'Cut a release branch from main',
      text: 'Branch from <code>main</code>, not <code>uat</code>, so rejected tickets stay out. Each approved ticket gets a PR into this branch.',
      cmd: `git fetch origin\ngit switch -c ${REL} origin/main\ngit push -u origin ${REL}`,
      ops: [{ t: 'branch', name: REL, from: 'main' }],
    },
    ...shipped.flatMap((t, i): Step[] => {
      const rebased = clash && t.id === '203'
      const squash: Step = {
        title: `PR ${t.id} into the release branch, squash merge`,
        text: `CI and review run on the PR.${rebased ? ' The branch is already rebased, so it is clean.' : ''}`,
        cmd: `# Open a PR: ${t.branch} → ${REL}\n# In your Git host: Squash and merge`,
        ops: [{ t: 'merge', from: t.branch, into: REL, id: `R${i + 1}`, tag: t.id, squash: true }],
      }
      if (!rebased)
        return [squash]
      return [{
        title: 'Rebase 203 onto the release branch',
        text: '<strong>Conflict</strong> with 201, already on the release branch. Fix the line once. CI tests the fix on the PR.',
        warn: 'Do not merge the release branch into the ticket.',
        cmd: `cd ../worktrees/203 && git fetch origin\ngit rebase origin/${REL}\n# CONFLICT in src/export.ts: fix it, then\ngit add src/export.ts && git rebase --continue\ngit push --force-with-lease`,
        ops: [{ t: 'rebase', b: t.branch, onto: REL, ids: t.commits.map(id => `${id}′`), tag: 'conflict resolved' }],
      }, squash]
    }),
    {
      title: 'One release PR to main, rebase and merge',
      text: `<code>main</code> gains ${commits(shipped.length)}, one per ticket, and <strong>no merge commit</strong>.`,
      warn: shipped.length > 1 ? `Do not squash this PR. It would collapse the ${shipped.length} ticket commits into one.` : undefined,
      cmd: `# Open a PR: ${REL} → main\n# In your Git host: Rebase and merge`,
      ops: [{ t: 'land', from: REL, into: 'main', tag: 'rebase and merge' }],
    },
    {
      title: 'Clean up and reset uat',
      text: `Remove shipped branches and worktrees. Reset <code>uat</code> to <code>main</code> so rejected tickets do not pile up.${rejected.length ? ` ${ids(rejected)} stays open.` : ''}`,
      cmd: [
        ...shipped.map(t => `git worktree remove ../worktrees/${t.id}`),
        'git fetch origin && git switch uat',
        'git reset --hard origin/main',
        'git push --force-with-lease origin uat',
      ].join('\n'),
      ops: [REL, 'uat', ...shipped.map(t => t.branch)].map(b => ({ t: 'delete', b })),
    },
  ]
}

function directSteps(shipped: Ticket[], clash: boolean): Step[] {
  return [
    ...shipped.map((t, i): Step => {
      const conflicts = clash && t.id === '203'
      return {
        title: `Separate PR for ${t.id} to main`,
        text: i === 0
          ? 'No release branch. Each approved ticket gets its own PR to <code>main</code>.'
          : 'This PR has to catch up with the previous one before it lands.',
        warn: conflicts ? 'The conflict with 201 is fixed on the way into production, and never tested on <code>uat</code>.' : undefined,
        cmd: `# Open a PR: ${t.branch} → main\n# In your Git host: Squash and merge`,
        ops: [{ t: 'merge', from: t.branch, into: 'main', id: `M${i + 2}`, tag: t.id, squash: true, warn: conflicts }],
      }
    }),
    {
      title: 'Same commits, harder path',
      text: `<code>main</code> also gains ${commits(shipped.length)}, but the combination was never tested before it reached production.`,
      ops: [],
    },
  ]
}
