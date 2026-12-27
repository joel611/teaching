import { useBroadcastChannel } from '@vueuse/core'
import { shallowRef, watch } from 'vue'

/**
 * State shared between the presenter and audience windows of one browser.
 * Slidev syncs clicks between them, but not component state.
 */
export function useSyncedRef<T>(name: string, initial: T) {
  const state = shallowRef(initial)
  const { data, post } = useBroadcastChannel<T, T>({ name: `git-branching:${name}` })
  watch(data, value => state.value = value)
  function set(value: T) {
    state.value = value
    post(value)
  }
  return [state, set] as const
}
