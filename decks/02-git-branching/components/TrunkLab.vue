<script setup lang="ts">
import type { Sync } from '../lib/trunk-steps'
import { useSlideContext } from '@slidev/client'
import { computed, useId } from 'vue'
import { SYNC_STEP, trunkSteps } from '../lib/trunk-steps'
import { useSyncedRef } from '../lib/use-synced-ref'

const { $clicksContext } = useSlideContext()
const radioName = useId()
const [sync, setSync] = useSyncedRef<Sync>('trunk', 'rebase')
const steps = computed(() => trunkSteps(sync.value))

function choose(value: Sync) {
  setSync(value)
  $clicksContext.current = SYNC_STEP
}
</script>

<template>
  <GitLab title="Trunk-based development" :steps="steps">
    <fieldset>
      <legend>Update the branch with</legend>
      <label><input type="radio" :name="radioName" :checked="sync === 'rebase'" @change="choose('rebase')">Rebase</label>
      <label><input type="radio" :name="radioName" :checked="sync === 'merge'" @change="choose('merge')">Merge (common mistake)</label>
    </fieldset>
  </GitLab>
</template>
