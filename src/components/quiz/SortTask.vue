<template>
  <QuizFrame
    :quiz="quiz"
    :result="result"
    :show-explanation="solved"
    @check="check"
    @reset="reset"
    @solve="solve"
  >
    <p class="mb-4 flex items-center gap-2 text-sm opacity-80">
      <v-icon icon="mdi-gesture-swipe-vertical" size="18" />
      Ziehe die Schritte an die richtige Position oder nutze die Pfeile.
    </p>

    <TransitionGroup class="flex flex-col gap-3" name="list" tag="ol">
      <li
        v-for="(step, i) in order"
        :key="step.id"
        class="step"
        :class="[stateClass(step, i), { dragging: dragId === step.id, over: overIndex === i && dragId !== step.id }]"
        draggable="true"
        @dragend="onDragEnd"
        @dragover.prevent="overIndex = i"
        @dragstart="onDragStart($event, step.id)"
        @drop.prevent="onDrop(i)"
      >
        <span class="pos">{{ i + 1 }}</span>
        <v-icon class="handle" icon="mdi-drag-vertical" />
        <span class="flex-1">{{ step.text }}</span>

        <v-icon
          v-if="checked"
          :color="step.order === i + 1 ? 'success' : 'error'"
          :icon="step.order === i + 1 ? 'mdi-check-circle' : 'mdi-close-circle'"
        />

        <div class="flex flex-col">
          <v-btn
            aria-label="Nach oben"
            density="comfortable"
            :disabled="i === 0"
            icon="mdi-chevron-up"
            size="small"
            variant="text"
            @click="move(i, i - 1)"
          />

          <v-btn
            aria-label="Nach unten"
            density="comfortable"
            :disabled="i === order.length - 1"
            icon="mdi-chevron-down"
            size="small"
            variant="text"
            @click="move(i, i + 1)"
          />
        </div>
      </li>
    </TransitionGroup>
  </QuizFrame>
</template>

<script lang="ts" setup>
  import type { QuizResult } from './QuizFrame.vue'
  import type { SortQuiz } from '@/data/quizzes'
  import { computed, ref } from 'vue'
  import QuizFrame from './QuizFrame.vue'

  type Step = SortQuiz['steps'][number]

  const props = defineProps<{ quiz: SortQuiz }>()

  const order = ref<Step[]>([...props.quiz.steps])
  const checked = ref(false)
  const solved = ref(false)
  const dragId = ref<string | null>(null)
  const overIndex = ref<number | null>(null)

  const result = computed<QuizResult | null>(() => checked.value
    ? { correct: order.value.filter((s, i) => s.order === i + 1).length, total: order.value.length }
    : null)

  function stateClass (step: Step, i: number) {
    if (!checked.value) return ''
    return step.order === i + 1 ? 'correct' : 'wrong'
  }

  function move (from: number, to: number) {
    const list = [...order.value]
    const [item] = list.splice(from, 1)
    list.splice(to, 0, item!)
    order.value = list
    checked.value = false
  }

  function onDragStart (e: DragEvent, id: string) {
    dragId.value = id
    e.dataTransfer?.setData('text/plain', id)
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
  }

  function onDrop (to: number) {
    const from = order.value.findIndex(s => s.id === dragId.value)
    if (from !== -1 && from !== to) move(from, to)
    onDragEnd()
  }

  function onDragEnd () {
    dragId.value = null
    overIndex.value = null
  }

  function check () {
    checked.value = true
  }

  function reset () {
    order.value = [...props.quiz.steps]
    checked.value = false
    solved.value = false
  }

  function solve () {
    order.value = props.quiz.steps.toSorted((a, b) => a.order - b.order)
    checked.value = true
    solved.value = true
  }
</script>

<style scoped>
.step {
  display: flex;
  align-items: center;
  gap: .75rem;
  padding: .6rem .75rem .6rem .6rem;
  background: #fff;
  border: 2px solid #e8d89a;
  border-radius: 16px;
  cursor: grab;
  font-size: 1.05rem;
  transition: border-color .15s, background .15s, box-shadow .15s;
  user-select: none;
}

.step:hover { border-color: #67917b; }
.step.dragging { opacity: .4; }
.step.over { box-shadow: 0 -4px 0 #ffd521; }
.step.correct { border-color: #4f8a5f; background: #eef5ef; }
.step.wrong { border-color: #d83b19; background: #fdecea; }

.pos {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #ffd521;
  color: #103a51;
  font-weight: 700;
}

.handle { color: #67917b; }

.list-move { transition: transform .25s ease; }

@media (max-width: 667px) {
  .handle { display: none; }
  .step { font-size: 1rem; gap: .5rem; }
}
</style>
