import { useSlideContext } from '@slidev/client'
import { computed, useId, watch } from 'vue'

/** Uses the slide's clicks to move through `count()` steps. */
export function useSteps(count: () => number) {
  const { $clicks, $clicksContext } = useSlideContext()
  // Toggles can change the number of steps. `maxMap` is reactive, so the slide's click total follows.
  const key = useId()
  watch(count, n => $clicksContext.maxMap.set(key, n - 1), { immediate: true })

  const current = computed(() => Math.min($clicks.value, count() - 1))
  function goTo(step: number) {
    $clicksContext.current = step
  }

  /** Slidev ignores arrow keys while a control has focus, which would leave the clicker dead. */
  function releaseFocus() {
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur()
  }

  return { current, goTo, releaseFocus }
}
