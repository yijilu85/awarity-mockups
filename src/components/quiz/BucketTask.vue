<template>
  <QuizFrame
    :can-check="placedCount > 0"
    :quiz="quiz"
    :result="result"
    :show-explanation="solved"
    @check="check"
    @reset="reset"
    @solve="solve"
  >
    <p class="mb-4 flex items-center gap-2 text-sm opacity-80">
      <v-icon icon="mdi-hand-back-right-outline" size="18" />
      Ziehe die Elemente in den passenden Bereich – oder tippe ein Element an und danach den Bereich.
    </p>

    <!-- Pool -->
    <div
      class="pool"
      :class="{ 'drop-target': dragId && placement[dragId] !== null }"
      @click="placeActive(null)"
      @dragover.prevent
      @drop.prevent="onDrop(null)"
    >
      <span v-if="poolItems.length === 0" class="text-sm opacity-60">Alle Elemente zugeordnet.</span>

      <button
        v-for="item in poolItems"
        :key="item.id"
        class="token"
        :class="{ active: activeId === item.id }"
        draggable="true"
        type="button"
        @click.stop="activate(item.id)"
        @dragend="dragId = null"
        @dragstart="onDragStart($event, item.id)"
      >
        {{ item.label }}
      </button>
    </div>

    <!-- Buckets -->
    <div class="mt-6 grid gap-4 md:grid-cols-3">
      <div
        v-for="bucket in quiz.buckets"
        :key="bucket.id"
        class="bucket"
        :class="[`bucket-${bucket.id}`, { 'drop-target': !!dragId || !!activeId }]"
        @click="placeActive(bucket.id)"
        @dragover.prevent
        @drop.prevent="onDrop(bucket.id)"
      >
        <div class="bucket-head">
          <span class="text-lg font-bold">{{ bucket.label }}</span>
          <span class="text-xs opacity-80">{{ bucket.hint }}</span>
        </div>

        <div class="bucket-body">
          <span v-if="itemsIn(bucket.id).length === 0" class="empty">Hier ablegen</span>

          <button
            v-for="item in itemsIn(bucket.id)"
            :key="item.id"
            class="token"
            :class="{
              active: activeId === item.id,
              correct: checked && item.bucket === bucket.id,
              wrong: checked && item.bucket !== bucket.id,
            }"
            draggable="true"
            type="button"
            @click.stop="activate(item.id)"
            @dragend="dragId = null"
            @dragstart="onDragStart($event, item.id)"
          >
            <v-icon
              v-if="checked"
              class="mr-1"
              :icon="item.bucket === bucket.id ? 'mdi-check' : 'mdi-close'"
              size="16"
            />
            {{ item.label }}
          </button>
        </div>
      </div>
    </div>
  </QuizFrame>
</template>

<script lang="ts" setup>
  import type { QuizResult } from './QuizFrame.vue'
  import type { BucketQuiz, JwtPart } from '@/data/quizzes'
  import { computed, reactive, ref } from 'vue'
  import QuizFrame from './QuizFrame.vue'

  const props = defineProps<{ quiz: BucketQuiz }>()

  const placement = reactive<Record<string, JwtPart | null>>({})
  const checked = ref(false)
  const solved = ref(false)
  const dragId = ref<string | null>(null)
  const activeId = ref<string | null>(null)

  function initState () {
    for (const item of props.quiz.items) placement[item.id] = null
  }
  initState()

  const poolItems = computed(() => props.quiz.items.filter(i => placement[i.id] === null))
  const placedCount = computed(() => props.quiz.items.length - poolItems.value.length)

  function itemsIn (bucket: JwtPart) {
    return props.quiz.items.filter(i => placement[i.id] === bucket)
  }

  const result = computed<QuizResult | null>(() => checked.value
    ? { correct: props.quiz.items.filter(i => placement[i.id] === i.bucket).length, total: props.quiz.items.length }
    : null)

  function place (id: string, bucket: JwtPart | null) {
    placement[id] = bucket
    checked.value = false
  }

  function activate (id: string) {
    activeId.value = activeId.value === id ? null : id
  }

  function placeActive (bucket: JwtPart | null) {
    if (!activeId.value) return
    place(activeId.value, bucket)
    activeId.value = null
  }

  function onDragStart (e: DragEvent, id: string) {
    dragId.value = id
    activeId.value = null
    e.dataTransfer?.setData('text/plain', id)
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
  }

  function onDrop (bucket: JwtPart | null) {
    if (dragId.value) place(dragId.value, bucket)
    dragId.value = null
  }

  function check () {
    checked.value = true
  }

  function reset () {
    initState()
    activeId.value = null
    checked.value = false
    solved.value = false
  }

  function solve () {
    for (const item of props.quiz.items) placement[item.id] = item.bucket
    activeId.value = null
    checked.value = true
    solved.value = true
  }
</script>

<style scoped>
.pool {
  display: flex;
  flex-wrap: wrap;
  gap: .6rem;
  min-height: 64px;
  padding: 1rem;
  border: 2px dashed #e8d89a;
  border-radius: 18px;
  background: #fff;
}

.token {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  padding: .45rem .8rem;
  border-radius: 12px;
  background: #f6ebb9;
  border: 2px solid #e8d89a;
  color: #103a51;
  font-family: var(--font-mono);
  font-size: .88rem;
  text-align: left;
  word-break: break-all;
  cursor: grab;
  box-shadow: 0 3px #e8d89a;
  transition: transform .1s, border-color .15s, background .15s;
}

.token:hover { transform: translateY(-1px); border-color: #67917b; }
.token.active { background: #ffd521; border-color: #103a51; }
.token.correct { background: #eef5ef; border-color: #4f8a5f; box-shadow: 0 3px #4f8a5f; }
.token.wrong { background: #fdecea; border-color: #d83b19; box-shadow: 0 3px #d83b19; }

.bucket {
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  overflow: hidden;
  background: #fff;
  border: 2px solid var(--bucket);
  min-height: 220px;
  transition: box-shadow .15s;
}

.bucket.drop-target { box-shadow: 0 0 0 4px rgba(255, 213, 33, .6); cursor: pointer; }

.bucket-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: .5rem;
  padding: .6rem 1rem;
  background: var(--bucket);
  color: #fff;
}

.bucket-body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: .5rem;
  flex: 1;
  padding: 1rem;
}

.empty {
  margin: auto;
  font-size: .9rem;
  opacity: .5;
}

/* Farben angelehnt an jwt.io, abgestimmt auf die Awarity-Palette */
.bucket-header { --bucket: #d83b19; }
.bucket-payload { --bucket: #67917b; }
.bucket-signature { --bucket: #103a51; }
</style>
