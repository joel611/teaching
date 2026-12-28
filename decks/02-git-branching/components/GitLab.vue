<script setup lang="ts">
import type { Step } from '../lib/git-graph'
import { computed, ref, watch } from 'vue'
import { useSteps } from '../lib/use-steps'

/** Steps through a git graph with slide clicks. */
const props = defineProps<{ title: string, steps: Step[] }>()

const { current, goTo, releaseFocus } = useSteps(() => props.steps.length)
const step = computed(() => props.steps[current.value])

const replays = ref(0)
const canReplay = computed(() => step.value.ops.some(o => o.t === 'rebase' || o.t === 'reset' || o.t === 'land' || (o.t === 'merge' && o.squash)))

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

    <GitGraph :key="replays" :steps="steps" :current="current" />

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
      <StepDots :labels="steps.map(s => s.title)" :current="current" @select="goTo">
        Step {{ current + 1 }} of {{ steps.length }}
      </StepDots>
    </footer>
  </div>
</template>
