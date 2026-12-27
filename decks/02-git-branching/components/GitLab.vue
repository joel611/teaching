<script setup lang="ts">
import type { Step } from '../lib/git-graph'
import { useSlideContext } from '@slidev/client'
import { computed, ref, useId, watch } from 'vue'
import { buildGraph, colorVar, drawGraph, graphHeight, laneY, pipeY } from '../lib/git-graph'

/** Steps through a git graph with slide clicks. */
const props = defineProps<{ title: string, steps: Step[] }>()

const { $clicks, $clicksContext } = useSlideContext()
// Toggles can change the number of steps. `maxMap` is reactive, so the slide's click total follows.
const clicksKey = useId()
watch(() => props.steps.length, n => $clicksContext.maxMap.set(clicksKey, n - 1), { immediate: true })
const current = computed(() => Math.min($clicks.value, props.steps.length - 1))
const step = computed(() => props.steps[current.value])
const graph = computed(() => buildGraph(props.steps, current.value))
// Height of the finished graph, so the text below does not move between steps.
const height = computed(() => graphHeight(buildGraph(props.steps, props.steps.length - 1)))
const svg = computed(() => drawGraph(graph.value, current.value, height.value))
const labels = computed(() => [
  ...graph.value.lanes.map((l, i) => ({ ...l, y: laneY(i) })),
  ...graph.value.pipes.map((p, i) => ({ ...p, deleted: false, y: pipeY(graph.value, i) })),
])

const replays = ref(0)
const canReplay = computed(() => step.value.ops.some(o => o.t === 'rebase' || o.t === 'land' || (o.t === 'merge' && o.squash)))

/** Slidev ignores arrow keys while a control has focus, which would leave the clicker dead. */
function releaseFocus() {
  if (document.activeElement instanceof HTMLElement)
    document.activeElement.blur()
}

const copied = ref(false)
watch(step, () => copied.value = false)
async function copy() {
  await navigator.clipboard.writeText(step.value.cmd!)
  copied.value = true
}
</script>

<template>
  <div class="git-lab" @change="releaseFocus" @click="releaseFocus">
    <header>
      <h1>{{ title }}</h1>
      <div class="controls">
        <slot />
      </div>
    </header>

    <div class="stage" :style="{ height: `${height}px` }">
      <div v-for="l in labels" :key="l.name" class="lane-label" :class="{ done: l.deleted }" :style="{ top: `${l.y - 10}px` }">
        <i :style="{ background: colorVar(l.color) }" /><span>{{ l.name }}</span><em v-if="l.deleted">✓</em>
      </div>
      <div :key="replays" class="graph" v-html="svg" />
    </div>

    <div class="step">
      <div class="step-text" aria-live="polite">
        <h2>{{ step.title }}</h2>
        <p v-html="step.text" />
        <p v-if="step.note" class="note" v-html="step.note" />
        <p v-if="step.warn" class="warn" v-html="step.warn" />
      </div>
      <div v-if="step.cmd" class="cmd">
        <pre>{{ step.cmd }}</pre>
        <button type="button" @click="copy">
          {{ copied ? 'Copied' : 'Copy' }}
        </button>
      </div>
    </div>

    <!-- Right-aligned: Slidev's hover navigation covers the bottom left corner. -->
    <footer>
      <button v-if="canReplay" type="button" class="replay" @click="replays++">
        ↻ Replay
      </button>
      <span>Step {{ current + 1 }} of {{ steps.length }}</span>
      <div class="dots" role="group" aria-label="Steps">
        <button
          v-for="(s, i) in steps" :key="i" type="button"
          :class="{ on: i === current, past: i < current }"
          :aria-label="`Go to step ${i + 1}: ${s.title}`"
          @click="$clicksContext.current = i"
        />
      </div>
    </footer>
  </div>
</template>

<style>
.git-lab {
  --bg: #f3f6f8; --surface: #ffffff; --ink: #13202b; --muted: #546675; --line: #d6dee5;
  --accent: #0e7c74; --accent-soft: #dcf1ee; --code-bg: #0f1b24; --code-ink: #d7e3ea;
  --good: #1b7f4b; --bad: #b3372d; --pill-ink: #ffffff;
  --c-main: #0e7c74; --c-uat: #a8690f; --c-rel: #7c4dd8; --c-t1: #2b6be0; --c-t2: #cc3a78; --c-t3: #c4551a;
  --mono: 'JetBrains Mono', ui-monospace, monospace;
  position: absolute; inset: 0; padding: 20px 28px 16px; display: flex; flex-direction: column; gap: 14px;
  background: var(--surface); color: var(--ink); font-size: 15px; line-height: 1.45;
}
html.dark .git-lab {
  --bg: #0d151c; --surface: #15202a; --ink: #e6eef3; --muted: #93a6b4; --line: #26343f;
  --accent: #3fc1b5; --accent-soft: #11332f; --code-bg: #081016;
  --good: #5ccf93; --bad: #f08075; --pill-ink: #0d151c;
  --c-main: #3fc1b5; --c-uat: #e5a93d; --c-rel: #a98af0; --c-t1: #6a9cff; --c-t2: #f06ba0; --c-t3: #f08a4b;
}
.git-lab h1 { white-space: nowrap; font-size: 24px; font-weight: 700; line-height: 1.2; margin: 0; }
.git-lab h2 { font-size: 18px; font-weight: 700; line-height: 1.25; margin: 0; }
.git-lab p { margin: 0; }
.git-lab code { font: .88em var(--mono); background: var(--accent-soft); padding: .1em .35em; border-radius: 4px; }
.git-lab :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.git-lab header { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.git-lab .controls { display: flex; gap: 18px; white-space: nowrap; }
.git-lab fieldset { display: flex; align-items: center; gap: 10px; border: 0; margin: 0; padding: 0; font-size: 13px; }
.git-lab legend { float: left; padding: 0; color: var(--muted); }
.git-lab label { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
.git-lab input { accent-color: var(--accent); }

.git-lab .stage { position: relative; flex: none; background: var(--bg); border: 1px solid var(--line); border-radius: 8px; overflow: hidden; box-sizing: content-box; }
.git-lab .graph { margin-left: 146px; }
.git-lab .graph svg { display: block; max-width: none; }
.git-lab .lane-label { position: absolute; left: 10px; width: 136px; height: 20px; display: flex; align-items: center; gap: 6px; font: 500 11px/1.2 var(--mono); white-space: nowrap; }
.git-lab .lane-label i { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.git-lab .lane-label.done { color: var(--muted); }
.git-lab .lane-label.done span { text-decoration: line-through; }
.git-lab .lane-label em { font-style: normal; color: var(--good); }

.git-lab .step { flex: 1; min-height: 0; display: flex; gap: 24px; align-items: flex-start; }
.git-lab .step-text { flex: 1; display: grid; gap: 7px; max-width: 62ch; }
.git-lab .note { color: var(--muted); font-size: 14px; }
.git-lab .warn { color: var(--bad); }
.git-lab .cmd { position: relative; flex: 0 0 440px; background: var(--code-bg); border-radius: 8px; }
.git-lab .cmd pre { margin: 0; padding: 10px 14px; overflow-x: auto; background: none; color: var(--code-ink); font: 11.5px/1.55 var(--mono); }
.git-lab .cmd button { position: absolute; top: 6px; right: 6px; padding: 1px 8px; font-size: 11px; color: var(--code-ink); background: var(--code-bg); border: 1px solid #ffffff33; border-radius: 6px; }

.git-lab footer { display: flex; align-items: center; justify-content: flex-end; gap: 16px; height: 22px; font-size: 13px; color: var(--muted); }
.git-lab .dots { display: flex; gap: 6px; }
.git-lab .dots button { width: 12px; height: 12px; padding: 0; border-radius: 50%; border: 2px solid var(--line); background: transparent; }
.git-lab .dots .past { border-color: var(--accent); }
.git-lab .dots .on { border-color: var(--accent); background: var(--accent); }
.git-lab .replay { padding: 1px 10px; border: 1px solid var(--line); border-radius: 6px; color: var(--ink); }

/* graph */
.git-lab .edge { fill: none; stroke-width: 2.5; }
.git-lab .node-c { fill: var(--surface); stroke-width: 2.5; }
.git-lab .node-f { fill: var(--bg); stroke-width: 2; }
.git-lab .node-t { font: 600 9px var(--mono); fill: var(--ink); text-anchor: middle; dominant-baseline: central; }
.git-lab .pill-t { font: 600 9.5px var(--mono); fill: var(--pill-ink); text-anchor: middle; dominant-baseline: central; }
.git-lab .halo { fill: none; stroke-width: 3; opacity: .35; }
.git-lab .fresh { transform-box: fill-box; transform-origin: center; animation: git-pop .35s ease-out backwards; }
.git-lab .fly { animation: git-fly .9s ease-in-out backwards; }
.git-lab .late { animation: git-fade-in .4s ease-out backwards; }
.git-lab .dimming { animation: git-dim .6s ease-out backwards; }
.git-lab .ghost { animation: git-squash 1.2s ease-in-out forwards; }
@keyframes git-pop { from { transform: scale(.4); opacity: 0; } }
@keyframes git-fade-in { from { opacity: 0; } }
@keyframes git-dim { from { opacity: 1; } }
@keyframes git-fly {
  0% { transform: translate(var(--dx), var(--dy)); }
  50% { transform: translate(calc(var(--dx) * .5), calc(var(--dy) * .5 - 34px)); }
  100% { transform: translate(0, 0); }
}
@keyframes git-squash {
  0% { transform: translate(0, 0); opacity: 1; }
  40% { transform: translate(var(--gx), 0); opacity: 1; }
  90% { transform: translate(var(--tx), var(--ty)); opacity: 1; }
  100% { transform: translate(var(--tx), var(--ty)); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .git-lab .fresh, .git-lab .fly, .git-lab .late, .git-lab .dimming { animation: none; }
  .git-lab .ghost { display: none; }
}
</style>
