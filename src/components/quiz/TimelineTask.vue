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
    <div class="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <!-- Token-Info -->
      <div>
        <p class="mb-2 font-bold">Token-Payload (Auszug)</p>

        <pre class="code">{
  <span class="k">"iat"</span>: <span class="v">{{ quiz.iat }}</span>,
  <span class="k">"nbf"</span>: <span class="q">???</span>,
  <span class="k">"exp"</span>: <span class="q">???</span>
}</pre>
      </div>

      <div>
        <p class="mb-2 font-bold">Zusatzinformationen</p>

        <div class="flex flex-wrap gap-2">
          <span v-for="o in quiz.offsets" :key="o" class="info-chip mono">{{ o }} s</span>
        </div>

        <p class="mt-3 text-sm opacity-80">
          Die Offsets beziehen sich auf <code class="mono">iat</code>.
          Ordne nbf und exp den richtigen Offset zu.
        </p>
      </div>
    </div>

    <!-- Marker-Ablage -->
    <div class="mt-6">
      <p class="mb-2 flex items-center gap-2 text-sm opacity-80">
        <v-icon icon="mdi-map-marker-outline" size="18" />
        Ziehe die Marker auf den Zeitstrahl – oder tippe einen Marker und dann eine Uhrzeit an.
      </p>

      <div class="tray" @click="placeActive(null)" @dragover.prevent @drop.prevent="onDrop(null)">
        <span v-if="trayMarkers.length === 0" class="text-sm opacity-60">Alle Marker platziert.</span>

        <button
          v-for="m in trayMarkers"
          :key="m.id"
          class="marker"
          :class="[`m-${m.id}`, { active: activeId === m.id }]"
          draggable="true"
          type="button"
          @click.stop="activate(m.id)"
          @dragend="dragId = null"
          @dragstart="onDragStart($event, m.id)"
        >
          <span class="mono font-bold">{{ m.label }}</span>
          <span class="text-xs opacity-80">{{ m.description }}</span>
        </button>
      </div>
    </div>

    <!-- Zeitstrahl -->
    <div class="timeline-scroll mt-6">
      <div class="timeline">
        <div
          v-if="windowStyle"
          class="window"
          :style="windowStyle"
        >
          <span>gültig · {{ windowMinutes }} Min</span>
        </div>

        <div class="axis" />

        <div
          v-for="(t, i) in ticks"
          :key="t"
          class="slot"
          :class="{ hot: !!dragId || !!activeId, over: overTick === t }"
          :style="{ left: `${pct(i)}%` }"
          @click="placeActive(t)"
          @dragleave="overTick = null"
          @dragover.prevent="overTick = t"
          @drop.prevent="onDrop(t)"
        >
          <div class="stack">
            <button
              v-for="m in markersAt(t)"
              :key="m.id"
              class="marker small"
              :class="[`m-${m.id}`, {
                active: activeId === m.id,
                correct: checked && quiz.solution[m.id] === t,
                wrong: checked && quiz.solution[m.id] !== t,
              }]"
              draggable="true"
              type="button"
              @click.stop="activate(m.id)"
              @dragend="dragId = null"
              @dragstart="onDragStart($event, m.id)"
            >
              <v-icon
                v-if="checked"
                :icon="quiz.solution[m.id] === t ? 'mdi-check' : 'mdi-close'"
                size="14"
              />

              <span class="mono font-bold">{{ m.label }}</span>
            </button>
          </div>

          <div class="tick" :class="{ major: t % 15 === 0 }" />
          <span class="tick-label" :class="{ major: t % 15 === 0 }">{{ formatMinutes(t) }}</span>
        </div>
      </div>

      <p class="mt-1 text-right text-xs opacity-70">05.12.2026 · UTC</p>
    </div>
  </QuizFrame>
</template>

<script lang="ts" setup>
  import type { QuizResult } from './QuizFrame.vue'
  import type { TimelineMarker, TimelineQuiz } from '@/data/quizzes'
  import { computed, reactive, ref } from 'vue'
  import { formatMinutes } from '@/data/quizzes'
  import QuizFrame from './QuizFrame.vue'

  const props = defineProps<{ quiz: TimelineQuiz }>()

  const placement = reactive<Record<TimelineMarker, number | null>>({ iat: null, nbf: null, exp: null })
  const checked = ref(false)
  const solved = ref(false)
  const dragId = ref<TimelineMarker | null>(null)
  const activeId = ref<TimelineMarker | null>(null)
  const overTick = ref<number | null>(null)

  const ticks = computed(() => {
    const list: number[] = []
    for (let t = props.quiz.start; t <= props.quiz.end; t += props.quiz.step) list.push(t)
    return list
  })

  function pct (i: number) {
    return 4 + (i / (ticks.value.length - 1)) * 92
  }

  function pctOf (t: number) {
    return pct(ticks.value.indexOf(t))
  }

  const trayMarkers = computed(() => props.quiz.markers.filter(m => placement[m.id] === null))
  const placedCount = computed(() => props.quiz.markers.length - trayMarkers.value.length)

  function markersAt (t: number) {
    return props.quiz.markers.filter(m => placement[m.id] === t)
  }

  const result = computed<QuizResult | null>(() => checked.value
    ? {
      correct: props.quiz.markers.filter(m => placement[m.id] === props.quiz.solution[m.id]).length,
      total: props.quiz.markers.length,
    }
    : null)

  /* Gültigkeitsfenster nbf → exp nach erfolgreichem Prüfen */
  const showWindow = computed(() => !!result.value && result.value.correct === result.value.total)
  const windowMinutes = computed(() => props.quiz.solution.exp - props.quiz.solution.nbf)
  const windowStyle = computed(() => {
    if (!showWindow.value) return null
    const left = pctOf(props.quiz.solution.nbf)
    const right = pctOf(props.quiz.solution.exp)
    return { left: `${left}%`, width: `${right - left}%` }
  })

  function place (id: TimelineMarker, t: number | null) {
    placement[id] = t
    checked.value = false
  }

  function activate (id: TimelineMarker) {
    activeId.value = activeId.value === id ? null : id
  }

  function placeActive (t: number | null) {
    if (!activeId.value) return
    place(activeId.value, t)
    activeId.value = null
  }

  function onDragStart (e: DragEvent, id: TimelineMarker) {
    dragId.value = id
    activeId.value = null
    e.dataTransfer?.setData('text/plain', id)
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
  }

  function onDrop (t: number | null) {
    if (dragId.value) place(dragId.value, t)
    dragId.value = null
    overTick.value = null
  }

  function check () {
    checked.value = true
  }

  function reset () {
    placement.iat = null
    placement.nbf = null
    placement.exp = null
    activeId.value = null
    checked.value = false
    solved.value = false
  }

  function solve () {
    Object.assign(placement, props.quiz.solution)
    activeId.value = null
    checked.value = true
    solved.value = true
  }
</script>

<style scoped>
.code {
  background: #103a51;
  color: #e9f0ee;
  border-radius: 16px;
  padding: 1rem 1.25rem;
  font-family: var(--font-mono);
  font-size: .95rem;
  overflow-x: auto;
}

.k { color: #a8d5bc; }
.v { color: #ffd521; font-weight: 700; }
.q { color: #ff9b84; }

.info-chip {
  padding: .4rem .9rem;
  border-radius: 12px;
  background: #ffd521;
  color: #103a51;
  font-weight: 700;
  box-shadow: 0 3px #67917b;
}

.tray {
  display: flex;
  flex-wrap: wrap;
  gap: .75rem;
  min-height: 64px;
  padding: .75rem 1rem;
  border: 2px dashed #e8d89a;
  border-radius: 18px;
  background: #fff;
  align-items: center;
}

.marker {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: .35rem .9rem;
  border-radius: 12px;
  color: #fff;
  background: var(--m);
  box-shadow: 0 3px rgba(16, 58, 81, .35);
  cursor: grab;
  border: 2px solid transparent;
  line-height: 1.2;
  transition: transform .1s;
}

.marker:hover { transform: translateY(-1px); }
.marker.active { border-color: #ffd521; box-shadow: 0 0 0 3px #ffd521; }
.marker.small { flex-direction: row; gap: .2rem; padding: .2rem .55rem; font-size: .9rem; }
.marker.correct { border-color: #7fc39a; box-shadow: 0 0 0 3px #7fc39a; }
.marker.wrong { border-color: #d83b19; box-shadow: 0 0 0 3px #d83b19; }

.m-iat { --m: #103a51; }
.m-nbf { --m: #67917b; }
.m-exp { --m: #d83b19; }

.timeline-scroll { overflow-x: auto; }

.timeline {
  position: relative;
  min-width: 640px;
  height: 190px;
  background: #fff;
  border-radius: 18px;
  border: 2px solid #e8d89a;
}

.axis {
  position: absolute;
  left: 2%;
  right: 2%;
  top: 120px;
  height: 4px;
  border-radius: 2px;
  background: #103a51;
}

.window {
  position: absolute;
  top: 12px;
  height: 112px;
  background: repeating-linear-gradient(45deg, rgba(103, 145, 123, .18) 0 10px, rgba(103, 145, 123, .28) 10px 20px);
  border-inline: 2px dashed #67917b;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.window span {
  margin-top: -2px;
  padding: 0 .5rem;
  border-radius: 0 0 8px 8px;
  background: #67917b;
  color: #fff;
  font-size: .75rem;
  font-weight: 700;
}

.slot {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 56px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  border-radius: 12px;
}

.slot.hot { cursor: pointer; }
.slot.hot:hover, .slot.over { background: rgba(255, 213, 33, .3); }

.stack {
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-start;
  align-items: center;
  gap: 4px;
  height: 108px;
  padding-top: 6px;
  position: relative;
  z-index: 1;
}

.tick {
  width: 2px;
  height: 12px;
  margin-top: 4px;
  background: #103a51;
}

.tick.major { width: 3px; height: 18px; }

.tick-label {
  margin-top: 6px;
  font-size: .8rem;
  font-family: var(--font-mono);
  opacity: .75;
}

.tick-label.major { font-weight: 700; opacity: 1; }
</style>
