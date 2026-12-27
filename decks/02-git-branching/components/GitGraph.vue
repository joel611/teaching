<script setup lang="ts">
import type { GraphStep } from '../lib/git-graph'
import { computed } from 'vue'
import { buildGraph, colorVar, drawGraph, graphHeight, laneY, pipeY } from '../lib/git-graph'

/** Draws the graph after `steps[current]`. `still` turns off the entry animations. */
const props = defineProps<{ steps: GraphStep[], current: number, still?: boolean }>()

const graph = computed(() => buildGraph(props.steps, props.current))
// Height of the finished graph, so the text below does not move between steps.
const height = computed(() => graphHeight(buildGraph(props.steps, props.steps.length - 1)))
const svg = computed(() => drawGraph(graph.value, props.still ? -1 : props.current, height.value))
const labels = computed(() => [
  ...graph.value.lanes.map((l, i) => ({ ...l, y: laneY(i) })),
  ...graph.value.pipes.map((p, i) => ({ ...p, deleted: false, y: pipeY(graph.value, i) })),
])
</script>

<template>
  <div class="stage" :style="{ height: `${height}px` }">
    <div v-for="l in labels" :key="l.name" class="lane-label" :class="{ done: l.deleted }" :style="{ top: `${l.y - 10}px` }">
      <i :style="{ background: colorVar(l.color) }" /><span>{{ l.name }}</span><em v-if="l.deleted">✓</em>
    </div>
    <div class="graph" v-html="svg" />
  </div>
</template>
