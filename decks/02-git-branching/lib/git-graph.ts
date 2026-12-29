/** Turns a list of git operations into a positioned commit graph, and draws it as SVG. */

export type Op =
  | { t: 'branch', name: string, from: string }
  | { t: 'commit', b: string, id: string, tag?: string, warn?: boolean }
  | { t: 'merge', from: string, into: string, id: string, tag?: string, warn?: boolean, squash?: boolean }
  /** Fast-forward: `into` takes the commits of `from` as they are, with no copies and no merge commit. */
  | { t: 'ff', from: string, into: string, tag?: string }
  /** Rebase and merge: copies every commit of `from` onto `into`. */
  | { t: 'land', from: string, into: string, tag?: string }
  | { t: 'rebase', b: string, onto: string, ids: string[], tag?: string }
  /** Drops every commit of `b` and points it at the tip of `to`. */
  | { t: 'reset', b: string, to: string, tag?: string }
  | { t: 'tag', b: string, tag: string, warn?: boolean }
  | { t: 'pipe', b: string, pipe: string, color: string, label: string }
  | { t: 'delete', b: string }

/** `text`, `note` and `warn` are trusted HTML. */
export interface Step {
  title: string
  text: string
  note?: string
  warn?: string
  cmd?: string
  /** Clears the graph, so this step starts a new example. */
  restart?: boolean
  ops: Op[]
}

interface Lane { name: string, color: string, deleted: boolean }
interface Node {
  kind: 'fork' | 'commit'
  id: string
  lane: number
  step: number
  color: string
  x: number
  y: number
  tag?: string
  warn?: boolean
  /** Step at which a rebase, reset or fast-forward replaced this node. */
  fadedStep?: number
  /** A rebase or fast-forward moved this commit away, so it is no longer drawn. A reset leaves it faded instead. */
  moved?: boolean
  /** Node this one moved from in a rebase, reset or fast-forward. */
  origin?: Node
  /** Commits a squash merge collapses into this one. */
  squashSrc: Node[]
}
interface Edge { a: Node, b: Node, color: string, out?: boolean, dashed?: boolean }
interface Pipe { name: string, color: string }
interface Run { pipe: number, src: Node, label: string, step: number, color: string }
export interface Graph { lanes: Lane[], nodes: Node[], edges: Edge[], pipes: Pipe[], runs: Run[] }

/** Drawing width, sized for Slidev's default 980px canvas. */
const WIDTH = 776

const MAX_DX = 80
const DY = 46
const X0 = 64
const RIGHT = 56
const Y0 = 42
const R = 12
const PIPE_GAP = 50
/** A rebase, reset or fast-forward plays in order: old lines leave, commits move, new lines connect. Seconds. */
const MOVE_START = 0.5
const MOVE_TIME = 0.9
const PIPE_DY = 28
const TICKET_COLORS = ['t1', 't2', 't3']
const BRANCH_COLORS: Record<string, string> = { main: 'main', production: 'main', uat: 'uat' }

export const colorVar = (c: string) => `var(--c-${c})`
export const laneY = (i: number) => Y0 + i * DY
export const pipeY = (g: Graph, i: number) => laneY(g.lanes.length - 1) + PIPE_GAP + i * PIPE_DY

const pillWidth = (label: string) => label.length * 5.9 + 14
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function laneColor(name: string, ticket: () => string) {
  return BRANCH_COLORS[name] ?? (name.startsWith('release/') ? 'rel' : ticket())
}

/** The part of a step the graph needs. */
export type GraphStep = Pick<Step, 'ops'>

function countNodes(steps: GraphStep[]) {
  const commits: Record<string, number> = {}
  let total = 0
  const add = (branch: string, n: number) => {
    commits[branch] = (commits[branch] ?? 0) + n
    total += n
  }
  for (const op of steps.flatMap(s => s.ops)) {
    if (op.t === 'branch' || op.t === 'reset')
      total++
    else if (op.t === 'commit')
      add(op.b, 1)
    else if (op.t === 'merge')
      add(op.into, 1)
    else if (op.t === 'rebase')
      add(op.b, op.ids.length)
    else if (op.t === 'land' || op.t === 'ff')
      add(op.into, commits[op.from])
  }
  return total
}

/** Builds the graph as it looks after `steps[current]`. */
export function buildGraph(steps: GraphStep[], current: number): Graph {
  const lanes: Lane[] = []
  const nodes: Node[] = []
  const edges: Edge[] = []
  const pipes: Pipe[] = []
  const runs: Run[] = []
  const laneOf: Record<string, number> = {}
  const tip: Record<string, Node> = {}
  const hist: Record<string, Node[]> = {}
  let tickets = 0
  // Commits are spaced so the finished graph fits, and do not move between steps.
  const dx = Math.min(MAX_DX, (WIDTH - X0 - RIGHT) / (countNodes(steps) - 1))

  function ensureLane(name: string) {
    if (name in laneOf)
      return
    laneOf[name] = lanes.length
    hist[name] = []
    lanes.push({ name, color: laneColor(name, () => TICKET_COLORS[tickets++ % 3]), deleted: false })
  }
  function addNode(branch: string, step: number, props: Partial<Node>): Node {
    const lane = laneOf[branch]
    const node: Node = {
      kind: 'commit',
      id: '',
      lane,
      step,
      color: lanes[lane].color,
      x: X0 + nodes.length * dx,
      y: laneY(lane),
      squashSrc: [],
      ...props,
    }
    nodes.push(node)
    hist[branch].push(node)
    tip[branch] = node
    return node
  }

  function apply(op: Op, step: number) {
    switch (op.t) {
      case 'branch': {
        ensureLane(op.name)
        const a = tip[op.from]
        const b = addNode(op.name, step, { kind: 'fork' })
        edges.push({ a, b, color: b.color, out: true })
        break
      }
      case 'commit': {
        ensureLane(op.b)
        const a = tip[op.b]
        const b = addNode(op.b, step, { id: op.id, tag: op.tag, warn: op.warn })
        if (a)
          edges.push({ a, b, color: b.color })
        break
      }
      case 'merge': {
        const a = tip[op.into]
        const src = tip[op.from]
        const squashSrc = op.squash
          ? hist[op.from].filter(n => n.kind === 'commit' && n.fadedStep === undefined)
          : []
        const b = addNode(op.into, step, { id: op.id, tag: op.tag, warn: op.warn, squashSrc })
        edges.push({ a, b, color: b.color }, { a: src, b, color: src.color, dashed: op.squash })
        break
      }
      case 'ff': {
        const live = hist[op.from].filter(n => !n.moved)
        const olds = live.filter(n => n.kind === 'commit')
        live.forEach((n) => {
          n.fadedStep = step
          n.moved = true
        })
        olds.forEach((origin, i) => {
          const a = tip[op.into]
          const b = addNode(op.into, step, { id: origin.id, x: origin.x, tag: i === olds.length - 1 ? op.tag : undefined, origin })
          edges.push({ a, b, color: b.color })
        })
        tip[op.from] = tip[op.into]
        break
      }
      case 'land': {
        const src = hist[op.from].filter(n => n.kind === 'commit')
        src.forEach((from, i) => {
          const a = tip[op.into]
          const b = addNode(op.into, step, { id: `${from.id}′`, tag: i === src.length - 1 ? op.tag : undefined })
          edges.push({ a, b, color: b.color }, { a: from, b, color: from.color, dashed: true })
        })
        break
      }
      case 'rebase': {
        const live = hist[op.b].filter(n => !n.moved)
        const olds = live.filter(n => n.kind === 'commit')
        live.forEach((n) => {
          n.fadedStep = step
          n.moved = true
        })
        let a = tip[op.onto]
        op.ids.forEach((id, order) => {
          const tag = order === op.ids.length - 1 ? op.tag : undefined
          const b = addNode(op.b, step, { id, tag, origin: olds[order] })
          edges.push({ a, b, color: b.color, out: order === 0 })
          a = b
        })
        break
      }
      case 'reset': {
        const origin = tip[op.b]
        hist[op.b].forEach(n => n.fadedStep ??= step)
        const a = tip[op.to]
        const b = addNode(op.b, step, { kind: 'fork', tag: op.tag, origin })
        edges.push({ a, b, color: b.color, out: true })
        break
      }
      case 'tag':
        tip[op.b].tag = op.tag
        tip[op.b].warn = op.warn
        break
      case 'pipe': {
        let pipe = pipes.findIndex(p => p.name === op.pipe)
        if (pipe < 0)
          pipe = pipes.push({ name: op.pipe, color: op.color }) - 1
        runs.push({ pipe, src: tip[op.b], label: op.label, step, color: op.color })
        break
      }
      case 'delete':
        lanes[laneOf[op.b]].deleted = true
        break
    }
  }

  steps.slice(0, current + 1).forEach((s, step) => s.ops.forEach(op => apply(op, step)))
  return { lanes, nodes, edges, pipes, runs }
}

export function graphHeight(g: Graph) {
  return (g.pipes.length ? pipeY(g, g.pipes.length - 1) : laneY(g.lanes.length - 1)) + 20
}

function edgePath({ a, b, out }: Edge) {
  const bend = Math.min(36, b.x - a.x)
  if (a.y === b.y)
    return `M${a.x} ${a.y} L${b.x} ${b.y}`
  if (out)
    return `M${a.x} ${a.y} C${a.x + 22} ${a.y} ${a.x + 14} ${b.y} ${a.x + bend} ${b.y} L${b.x} ${b.y}`
  const k = b.x - bend
  return `M${a.x} ${a.y} L${k} ${a.y} C${k + 22} ${a.y} ${k + 14} ${b.y} ${b.x} ${b.y}`
}

const circle = (n: Node, cls = 'node-c', r = R) =>
  `<circle class="${cls}" cx="${n.x}" cy="${n.y}" r="${r}" stroke="${colorVar(n.color)}"/>`
const label = (n: Node) => `<text class="node-t" x="${n.x}" y="${n.y}">${esc(n.id)}</text>`

/** Draws the graph. Everything added in step `current` gets an entry animation. */
export function drawGraph(g: Graph, current: number, height: number): string {
  const guide = (y: number) =>
    `<line x1="0" x2="${WIDTH}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="2 6"/>`
  const faded = (n: Node) => n.fadedStep !== undefined
  const fading = (n: Node) => n.fadedStep === current
  const opacity = (on: boolean) => on ? ' opacity=".28"' : ''
  const movers = g.nodes.filter(n => n.step === current && n.origin)
  const landed = MOVE_START + MOVE_TIME

  let s = `<svg width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}" role="img" aria-label="Git commit graph">`
  s += g.lanes.map((_, i) => guide(laneY(i))).join('')

  for (const e of g.edges) {
    const { a, b } = e
    const gone = [a, b].filter(n => n.moved)
    if (gone.length && !gone.some(fading))
      continue
    const cls = ['edge']
    let style = ''
    if (gone.length) {
      cls.push('leaving')
    }
    else if (fading(a) || fading(b)) {
      cls.push('dimming')
    }
    if (movers.includes(b)) {
      cls.push('connect')
      style = ` pathLength="1" style="animation-delay:${landed}s"`
    }
    else if (b.step === current && a.lane !== b.lane && !e.out && !e.dashed) {
      cls.push('connect')
      style = ' pathLength="1"'
    }
    else if (b.step === current && b.squashSrc.length) {
      cls.push('late')
      style = ' style="animation-delay:1.1s"'
    }
    s += `<path class="${cls.join(' ')}"${style} d="${edgePath(e)}" stroke="${colorVar(e.color)}"${opacity([a, b].some(n => faded(n) && !n.moved))}${e.dashed ? ' stroke-dasharray="6 5"' : ''}/>`
  }

  for (const n of g.nodes) {
    if (n.moved && !(n.kind === 'fork' && fading(n)))
      continue
    const fresh = n.step === current
    const cls: string[] = []
    let style = ''
    if (fresh)
      cls.push(n.origin ? 'slide' : 'fresh')
    if (fading(n))
      cls.push(n.moved ? 'leaving' : 'dimming')
    if (fresh && n.origin)
      style = ` style="--dx:${n.origin.x - n.x}px;--dy:${n.origin.y - n.y}px;animation-delay:${MOVE_START}s"`
    else if (fresh && n.squashSrc.length)
      style = ' style="animation-delay:1.1s"'
    s += `<g class="${cls.join(' ')}"${style}${opacity(faded(n) && !n.moved)}>`
    if (n.kind === 'fork') {
      s += circle(n, 'node-f', 6)
    }
    else {
      if (fresh)
        s += circle(n, 'halo', R + 5)
      s += circle(n) + label(n)
    }
    if (n.tag) {
      const w = pillWidth(n.tag)
      s += `<rect x="${n.x - w / 2}" y="${n.y - 36}" width="${w}" height="17" rx="8.5" fill="${n.warn ? 'var(--bad)' : colorVar(n.color)}"/>`
      s += `<text class="pill-t" x="${n.x}" y="${n.y - 27.5}">${esc(n.tag)}</text>`
    }
    s += '</g>'
  }

  s += g.pipes.map((_, i) => guide(pipeY(g, i))).join('')
  // A run on a moved commit waits until the commit is in place.
  const wait = (r: Run) => r.step === current && movers.includes(r.src) ? ` style="animation-delay:${landed}s"` : ''
  for (const r of g.runs) {
    s += `<line class="${wait(r) && 'late'}"${wait(r)} x1="${r.src.x}" x2="${r.src.x}" y1="${r.src.y + R + 2}" y2="${pipeY(g, r.pipe) - 10}" stroke="${colorVar(r.color)}" stroke-width="1.5" stroke-dasharray="3 4"/>`
  }
  for (const r of g.runs) {
    const y = pipeY(g, r.pipe)
    const w = pillWidth(r.label)
    s += `<g class="${r.step === current ? 'fresh' : ''}"${wait(r)}><rect x="${r.src.x - w / 2}" y="${y - 10}" width="${w}" height="20" rx="10" fill="${colorVar(r.color)}"/><text class="pill-t" x="${r.src.x}" y="${y}">${esc(r.label)}</text></g>`
  }

  // Ghost copies of squashed commits gather at the branch tip, then move to the new commit.
  for (const n of g.nodes.filter(n => n.step === current)) {
    const last = n.squashSrc[n.squashSrc.length - 1]
    for (const src of n.squashSrc)
      s += `<g class="ghost" style="--gx:${last.x - src.x}px;--tx:${n.x - src.x}px;--ty:${n.y - src.y}px">${circle(src)}${label(src)}</g>`
  }
  return `${s}</svg>`
}
