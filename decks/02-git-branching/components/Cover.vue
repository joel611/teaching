<script setup lang="ts">
import type { Op } from '../lib/git-graph'

defineProps<{ title: string, subtitle: string }>()

/** Three tickets run in parallel, and each lands on main as one commit. */
const ops: Op[] = [
  { t: 'commit', b: 'main', id: 'A' },
  { t: 'branch', name: 'agent-1', from: 'main' },
  { t: 'commit', b: 'agent-1', id: 'B' },
  { t: 'branch', name: 'agent-2', from: 'main' },
  { t: 'commit', b: 'agent-2', id: 'C' },
  { t: 'branch', name: 'agent-3', from: 'main' },
  { t: 'commit', b: 'agent-3', id: 'D' },
  { t: 'merge', from: 'agent-1', into: 'main', id: 'B′', squash: true },
  { t: 'merge', from: 'agent-2', into: 'main', id: 'C′', squash: true },
  { t: 'merge', from: 'agent-3', into: 'main', id: 'D′', squash: true },
]
</script>

<template>
  <div class="git-lab cover">
    <div>
      <h1>{{ title }}</h1>
      <p>{{ subtitle }}</p>
    </div>
    <GitGraph :steps="[{ ops }]" :current="0" still />
  </div>
</template>
