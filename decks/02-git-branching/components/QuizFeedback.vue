<script setup lang="ts">
defineProps<{ correct: boolean, why: string, last: boolean }>()
defineEmits<{ next: [] }>()
</script>

<template>
  <div class="feedback" :class="{ missed: !correct }" aria-live="polite">
    <p><strong>{{ correct ? 'Correct.' : 'Not quite.' }}</strong> {{ why }}</p>
    <button type="button" class="primary" @click="$emit('next')">
      {{ last ? 'See score' : 'Next question' }}
    </button>
  </div>
</template>
