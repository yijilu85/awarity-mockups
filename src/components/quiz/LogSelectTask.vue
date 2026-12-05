<template>
  <QuizFrame
    :can-check="selectedCount > 0"
    :quiz="quiz"
    :result="result"
    :show-explanation="solved"
    @check="check"
    @reset="reset"
    @solve="solve"
  >
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <p class="flex items-center gap-2 text-sm opacity-80">
        <v-icon icon="mdi-cursor-default-click-outline" size="18" />
        Klicke verdächtige Zeilen an und wähle den Angriffstyp.
      </p>

      <v-chip color="navy" size="small" variant="tonal">
        {{ selectedCount }} Zeile(n) markiert
      </v-chip>
    </div>

    <div class="terminal">
      <div class="terminal-bar">
        <span class="dot bg-[#d83b19]" />
        <span class="dot bg-[#ffd521]" />
        <span class="dot bg-[#67917b]" />
        <span class="ml-3 text-xs opacity-70">auth-server.log</span>
      </div>

      <div class="log-scroll">
        <div
          v-for="line in quiz.lines"
          :key="line.id"
          class="log-row"
          :class="rowClass(line)"
        >
          <button
            :aria-pressed="!!state[line.id]?.selected"
            class="log-line"
            type="button"
            @click="toggle(line.id)"
          >
            <v-icon
              class="shrink-0"
              :icon="state[line.id]?.selected ? 'mdi-checkbox-marked' : 'mdi-checkbox-blank-outline'"
              size="20"
            />

            <span class="cols mono">
              <span class="c-time w-[8ch]">{{ line.time }}</span>
              <span class="w-[10ch]">user=<span class="c-user">{{ line.user }}</span></span>
              <span class="w-[15ch]">ip=<span class="c-ip">{{ line.ip }}</span></span>
              <span class="w-[10ch]">otp=<span class="c-otp">{{ line.otp }}</span></span>
              <span class="w-[4ch]" :class="line.status === 'OK' ? 'c-ok' : 'c-fail'">{{ line.status }}</span>
            </span>
          </button>

          <div v-if="state[line.id]?.selected" class="type-select">
            <v-select
              v-model="state[line.id]!.type"
              bg-color="surface"
              density="compact"
              hide-details
              :items="quiz.attackTypes"
              placeholder="Angriffstyp wählen"
              rounded="lg"
              variant="solo"
              @update:model-value="checked = false"
            />
          </div>

          <v-icon
            v-if="checked"
            class="shrink-0"
            :color="isCorrect(line) ? 'success' : 'error'"
            :icon="isCorrect(line) ? 'mdi-check-circle' : 'mdi-close-circle'"
          />
        </div>
      </div>
    </div>
  </QuizFrame>
</template>

<script lang="ts" setup>
  import type { QuizResult } from './QuizFrame.vue'
  import type { LogLine, LogSelectQuiz } from '@/data/quizzes'
  import { computed, reactive, ref } from 'vue'
  import QuizFrame from './QuizFrame.vue'

  const props = defineProps<{ quiz: LogSelectQuiz }>()

  type RowState = { selected: boolean, type: string | null }

  const state = reactive<Record<string, RowState>>({})
  const checked = ref(false)
  const solved = ref(false)

  function initState () {
    for (const line of props.quiz.lines) state[line.id] = { selected: false, type: null }
  }
  initState()

  const selectedCount = computed(() => Object.values(state).filter(s => s.selected).length)

  function isCorrect (line: LogLine) {
    const s = state[line.id]!
    return line.attack ? s.selected && s.type === line.attack : !s.selected
  }

  const result = computed<QuizResult | null>(() => checked.value
    ? { correct: props.quiz.lines.filter(l => isCorrect(l)).length, total: props.quiz.lines.length }
    : null)

  function rowClass (line: LogLine) {
    const s = state[line.id]!
    return {
      selected: s.selected,
      correct: checked.value && isCorrect(line),
      wrong: checked.value && !isCorrect(line),
    }
  }

  function toggle (id: string) {
    const s = state[id]!
    s.selected = !s.selected
    if (!s.selected) s.type = null
    checked.value = false
  }

  function check () {
    checked.value = true
  }

  function reset () {
    initState()
    checked.value = false
    solved.value = false
  }

  function solve () {
    for (const line of props.quiz.lines) {
      state[line.id] = { selected: !!line.attack, type: line.attack ?? null }
    }
    checked.value = true
    solved.value = true
  }
</script>

<style scoped>
.terminal {
  background: #103a51;
  border-radius: 18px;
  overflow: hidden;
  color: #e9f0ee;
}

.terminal-bar {
  display: flex;
  align-items: center;
  gap: .4rem;
  padding: .6rem 1rem;
  background: #0c2e40;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.log-scroll {
  overflow-x: auto;
  padding: .5rem;
}

.log-row {
  display: flex;
  align-items: center;
  gap: .75rem;
  min-width: max-content;
  padding: .25rem .5rem;
  border-radius: 10px;
  border: 2px solid transparent;
  transition: background .15s;
}

.log-row:hover { background: rgba(255, 255, 255, .06); }
.log-row.selected { background: rgba(255, 213, 33, .16); border-color: #ffd521; }
.log-row.correct { border-color: #7fc39a; }
.log-row.wrong { border-color: #ff7a5c; background: rgba(216, 59, 25, .22); }

.log-line {
  display: flex;
  align-items: center;
  gap: .75rem;
  padding: .35rem 0;
  font-size: .95rem;
  text-align: left;
  cursor: pointer;
  color: inherit;
}

.type-select { width: 220px; }

.cols { display: flex; gap: 1.5ch; white-space: nowrap; }
.cols > span { display: inline-block; }

.c-time { color: #9fb7c4; }
.c-user { color: #ffd521; }
.c-ip { color: #a8d5bc; }
.c-otp { color: #fff; font-weight: 700; }
.c-ok { color: #7fc39a; font-weight: 700; }
.c-fail { color: #ff7a5c; font-weight: 700; }
</style>
