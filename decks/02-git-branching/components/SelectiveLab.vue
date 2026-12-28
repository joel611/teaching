<script setup lang="ts">
import { selectiveSteps } from '../lib/selective-steps'
</script>

<template>
  <GitLab title="Selective promotion" :steps="selectiveSteps" />
</template>
