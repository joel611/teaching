<script setup lang="ts">
import type { Scenario } from '../lib/selective-steps'
import { useSlideContext } from '@slidev/client'
import { computed, useId } from 'vue'
import { DECISION_STEP, selectiveSteps, TICKET_IDS } from '../lib/selective-steps'
import { useSyncedRef } from '../lib/use-synced-ref'

const { $clicksContext } = useSlideContext()
const radioName = useId()
const [scenario, setScenario] = useSyncedRef<Scenario>('selective', {
  approved: ['201', '203'],
  conflict: true,
  landing: 'release',
})
const steps = computed(() => selectiveSteps(scenario.value))

function change(patch: Partial<Scenario>) {
  setScenario({ ...scenario.value, ...patch })
  $clicksContext.current = DECISION_STEP
}
function toggle(id: string) {
  const { approved } = scenario.value
  change({ approved: TICKET_IDS.filter(t => t === id ? !approved.includes(t) : approved.includes(t)) })
}
/** At least one ticket has to ship. */
const isLastApproved = (id: string) => scenario.value.approved.length === 1 && scenario.value.approved[0] === id
</script>

<template>
  <GitLab title="Selective promotion" :steps="steps">
    <fieldset>
      <legend>Approved</legend>
      <label v-for="id in TICKET_IDS" :key="id">
        <input type="checkbox" :checked="scenario.approved.includes(id)" :disabled="isLastApproved(id)" @change="toggle(id)">{{ id }}
      </label>
    </fieldset>
    <fieldset>
      <label><input type="checkbox" :checked="scenario.conflict" @change="change({ conflict: !scenario.conflict })">201 and 203 clash</label>
    </fieldset>
    <fieldset>
      <legend>Land via</legend>
      <label><input type="radio" :name="radioName" :checked="scenario.landing === 'release'" @change="change({ landing: 'release' })">Release branch</label>
      <label><input type="radio" :name="radioName" :checked="scenario.landing === 'direct'" @change="change({ landing: 'direct' })">Straight to main</label>
    </fieldset>
  </GitLab>
</template>
