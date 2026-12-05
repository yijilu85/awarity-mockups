<template>
  <section class="quiz-frame">
    <div class="mb-3 flex flex-wrap items-center gap-2">
      <v-chip color="navy" size="small" variant="flat">
        <v-icon v-if="module" class="mr-1" :icon="module.icon" size="16" />
        {{ module?.title }}
      </v-chip>

      <v-chip color="primary" size="small" variant="flat">Aufgabe {{ quiz.number }}</v-chip>
      <v-chip class="type-chip" size="small" variant="flat">{{ quiz.typeLabel }}</v-chip>
    </div>

    <h1 class="page-title mb-4">{{ quiz.title }}</h1>
    <p class="prompt mb-6">{{ quiz.prompt }}</p>

    <div class="form-container">
      <slot />
    </div>

    <div class="mt-6 flex flex-wrap items-center gap-4">
      <v-btn
        class="btn-yellow"
        :disabled="!canCheck"
        prepend-icon="mdi-check-bold"
        size="large"
        @click="onCheck"
      >
        Prüfen
      </v-btn>

      <v-btn class="btn-green" prepend-icon="mdi-restart" size="large" @click="emit('reset')">
        Zurücksetzen
      </v-btn>

      <v-btn class="text-btn" prepend-icon="mdi-lightbulb-on-outline" variant="text" @click="emit('solve')">
        Lösung zeigen
      </v-btn>
    </div>

    <v-expand-transition>
      <div v-if="result && allCorrect" class="mt-6">
        <v-alert color="success" icon="mdi-party-popper" rounded="xl" variant="tonal">
          <div class="text-lg font-bold">Super, alles richtig!</div>
        </v-alert>
      </div>
    </v-expand-transition>

    <!-- Hinweis-Overlay bei falscher Antwort -->
    <v-dialog v-model="hintOpen" max-width="560">
      <div class="hint-card">
        <div class="mb-4 flex items-center gap-3">
          <div class="hint-icon">
            <v-icon color="navy" icon="mdi-lightbulb-on-outline" size="28" />
          </div>

          <div>
            <h2 class="text-2xl font-bold">Hinweis</h2>

            <p v-if="result" class="wrong-count">
              {{ result.correct }} von {{ result.total }} richtig
            </p>
          </div>
        </div>

        <p class="mb-2 leading-relaxed">{{ quiz.hint }}</p>
        <p class="text-sm opacity-80">Falsche Antworten sind rot markiert.</p>

        <div class="mt-6 flex flex-wrap justify-end gap-4">
          <v-btn class="text-btn" variant="text" @click="hintOpen = false; emit('solve')">
            Lösung zeigen
          </v-btn>

          <v-btn class="btn-yellow" prepend-icon="mdi-pencil" @click="hintOpen = false">
            Nochmal versuchen
          </v-btn>
        </div>
      </div>
    </v-dialog>

    <v-expand-transition>
      <div v-if="allCorrect || showExplanation" class="explanation mt-6">
        <div class="mb-3 flex items-center gap-2">
          <v-icon color="navy" icon="mdi-information-outline" />
          <h2 class="text-xl font-bold">Erklärung</h2>
        </div>

        <div v-for="(block, i) in quiz.explanation" :key="i" class="mb-3 last:mb-0">
          <p v-if="block.title" class="mb-1 font-bold">{{ block.title }}</p>
          <p v-if="block.text">{{ block.text }}</p>

          <ul v-if="block.list" class="list-disc space-y-1 pl-5">
            <li v-for="(item, j) in block.list" :key="j">
              <code v-if="item.term" class="term">{{ item.term }}</code>
              {{ item.text }}
            </li>
          </ul>
        </div>
      </div>
    </v-expand-transition>

    <div class="mt-10 flex flex-wrap justify-between gap-4">
      <v-btn
        v-if="prev"
        class="text-btn"
        prepend-icon="mdi-arrow-left"
        :to="`/quiz/${prev.id}`"
        variant="text"
      >
        {{ prev.title }}
      </v-btn>

      <span v-else />

      <v-btn v-if="next" append-icon="mdi-arrow-right" class="btn-green" :to="`/quiz/${next.id}`">
        Nächste Aufgabe
      </v-btn>

      <v-btn v-else append-icon="mdi-home" class="btn-green" to="/">Zur Übersicht</v-btn>
    </div>
  </section>
</template>

<script lang="ts" setup>
  import type { Quiz } from '@/data/quizzes'
  import { computed, nextTick, ref } from 'vue'
  import { getModule, quizzes } from '@/data/quizzes'

  export interface QuizResult {
    correct: number
    total: number
  }

  const props = withDefaults(defineProps<{
    quiz: Quiz
    result: QuizResult | null
    canCheck?: boolean
    showExplanation?: boolean
  }>(), {
    canCheck: true,
    showExplanation: false,
  })

  const emit = defineEmits<{
    check: []
    reset: []
    solve: []
  }>()

  const module = computed(() => getModule(props.quiz.moduleId))
  const allCorrect = computed(() => !!props.result && props.result.correct === props.result.total)

  const hintOpen = ref(false)

  async function onCheck () {
    emit('check')
    await nextTick()
    hintOpen.value = !!props.result && props.result.correct !== props.result.total
  }

  const index = computed(() => quizzes.findIndex(q => q.id === props.quiz.id))
  const prev = computed(() => quizzes[index.value - 1])
  const next = computed(() => quizzes[index.value + 1])
</script>

<style scoped>
.prompt {
  font-size: 1.2rem;
  max-width: 820px;
}

.type-chip {
  background: #f6ebb9 !important;
  color: #103a51 !important;
  border: 1px solid #e8d89a;
}

.text-btn {
  color: #103a51;
  font-size: 1.05rem;
}

.explanation {
  background: #f6ebb9;
  border: 1px solid #e8d89a;
  border-radius: 25px;
  padding: 1.5rem 2rem;
  line-height: 1.55;
}

.hint-card {
  background: #fcf9e7;
  border-radius: 25px;
  padding: 2rem;
  color: #103a51;
  border-top: 8px solid #ffd521;
}

.hint-icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #ffd521;
  flex-shrink: 0;
}

.wrong-count {
  color: #d83b19;
  font-weight: 700;
}

.term {
  background: #fcf9e7;
  border-radius: 6px;
  padding: 0 .35rem;
  font-weight: 700;
}

@media (max-width: 667px) {
  .explanation { padding: 1.25rem; }
}
</style>
