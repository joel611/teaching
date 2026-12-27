<script setup lang="ts">
defineProps<{ labels: string[], current: number }>()
defineEmits<{ select: [step: number] }>()
</script>

<template>
  <span><slot /></span>
  <div class="dots" role="group" aria-label="Steps">
    <button
      v-for="(label, i) in labels" :key="i" type="button"
      :class="{ on: i === current, past: i < current }"
      :aria-label="`Go to ${i + 1}: ${label}`"
      @click="$emit('select', i)"
    />
  </div>
</template>
