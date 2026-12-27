<script setup lang="ts">
import { computed } from 'vue'
import { questions } from '../lib/quiz-questions'
import { useSteps } from '../lib/use-steps'
import { useSyncedRef } from '../lib/use-synced-ref'

// One step per question, plus the result.
const { current, goTo, releaseFocus } = useSteps(() => questions.length + 1)
/** Chosen option per question index. */
const [picks, setPicks] = useSyncedRef<Record<number, number>>('quiz', {})

const question = computed(() => questions[current.value])
const pick = computed(() => picks.value[current.value])
const answered = computed(() => pick.value !== undefined)
const correct = computed(() => pick.value === question.value?.answer)
const feedback = computed(() => ({
  correct: correct.value,
  why: question.value.why,
  last: current.value === questions.length - 1,
}))
const score = computed(() => questions.filter((q, i) => picks.value[i] === q.answer).length)
const verdict = computed(() => {
  if (score.value === questions.length)
    return 'You have both models down.'
  return score.value >= questions.length * 2 / 3
    ? 'Solid. Step through the labs again for the ones you missed.'
    : 'Worth another pass through the labs.'
})

function choose(option: number) {
  setPicks({ ...picks.value, [current.value]: option })
}
function restart() {
  setPicks({})
  goTo(0)
}
</script>

<template>
  <div class="git-lab" @click="releaseFocus">
    <header>
      <h1>{{ question?.graph ? 'Quiz: what next?' : 'Quiz' }}</h1>
      <span class="score">Score {{ score }}</span>
    </header>

    <template v-if="question">
      <GitGraph v-if="question.graph" :key="current" :steps="[{ ops: question.graph }]" :current="0" still />
      <div class="quiz" :class="{ concept: !question.graph }">
        <div class="quiz-text">
          <p v-if="question.situation && !answered">
            {{ question.situation }}
          </p>
          <h2>{{ question.text }}</h2>
          <QuizFeedback v-if="answered && question.graph" v-bind="feedback" @next="goTo(current + 1)" />
        </div>
        <div class="opts">
          <button
            v-for="(option, i) in question.options" :key="`${current}-${i}`" type="button" :disabled="answered"
            :class="{ right: answered && i === question.answer, wrong: i === pick && !correct }"
            @click="choose(i)"
          >
            {{ option }}
          </button>
        </div>
        <QuizFeedback v-if="answered && !question.graph" v-bind="feedback" @next="goTo(current + 1)" />
      </div>
    </template>
    <div v-else class="result">
      <strong>{{ score }} / {{ questions.length }}</strong>
      <p>{{ verdict }}</p>
      <button type="button" class="primary" @click="restart">
        Try again
      </button>
    </div>

    <footer>
      <StepDots :labels="questions.map(q => q.text)" :current="current" @select="goTo">
        {{ question ? `Question ${current + 1} of ${questions.length}` : 'Result' }}
      </StepDots>
    </footer>
  </div>
</template>
