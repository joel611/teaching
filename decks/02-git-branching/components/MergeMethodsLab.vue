<script setup lang="ts">
import { useSlideContext } from '@slidev/client'
import { useId } from 'vue'
import { mergeMethods } from '../lib/merge-methods-steps'

const { $clicks, $clicksContext } = useSlideContext()
const radioName = useId()

const steps = mergeMethods.flatMap(m => m.steps.map((s, i) => ({ ...s, restart: i === 0 })))
const starts = mergeMethods.map((_, i) => mergeMethods.slice(0, i).flatMap(m => m.steps).length)
</script>

<template>
  <GitLab class="large-graph" title="Four ways to land a branch" :steps="steps">
    <fieldset>
      <legend>Method</legend>
      <label v-for="(m, i) in mergeMethods" :key="m.name">
        <input
          type="radio" :name="radioName"
          :checked="$clicks >= starts[i] && $clicks < (starts[i + 1] ?? Infinity)"
          @change="$clicksContext.current = starts[i]"
        >{{ m.name }}
      </label>
    </fieldset>
  </GitLab>
</template>
