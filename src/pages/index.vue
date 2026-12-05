<template>
  <div>
    <section class="hero">
      <div class="flex items-center justify-center gap-4">
        <AwarityMascot :size="120" />
        <h1 class="hero-title">Awarity</h1>
      </div>

      <p class="mx-auto mt-6 max-w-[800px] text-lg">
        Interaktive Quiz-Mockups für die Lernmodule. Sortiere Angriffsschritte, analysiere Server-Logs,
        zerlege JSON Web Tokens und lies Zeitstempel – und lerne nebenbei, wie Angreifer denken.
      </p>

      <div class="mt-8 flex flex-wrap justify-center gap-4">
        <v-btn class="btn-yellow" prepend-icon="mdi-play" size="large" :to="`/quiz/${quizzes[0]!.id}`">
          Jetzt starten
        </v-btn>
      </div>
    </section>

    <section v-for="mod in modules" :key="mod.id" class="mt-14">
      <div class="mb-6 flex items-center gap-3">
        <div class="mod-icon"><v-icon :icon="mod.icon" size="26" /></div>

        <div>
          <h2 class="section-title">{{ mod.title }}</h2>
          <p class="opacity-80">{{ mod.description }}</p>
        </div>
      </div>

      <div class="grid gap-5 md:grid-cols-2">
        <router-link
          v-for="q in quizzes.filter(q => q.moduleId === mod.id)"
          :key="q.id"
          class="quiz-card"
          :to="`/quiz/${q.id}`"
        >
          <div class="mb-3 flex flex-wrap gap-2">
            <v-chip color="primary" size="small" variant="flat">Aufgabe {{ q.number }}</v-chip>

            <v-chip class="type-chip" size="small" variant="flat">
              <v-icon class="mr-1" :icon="typeIcons[q.type]" size="14" />
              {{ q.typeLabel }}
            </v-chip>
          </div>

          <h3 class="mb-2 text-xl font-bold">{{ q.title }}</h3>
          <p class="line-clamp-2 opacity-80">{{ q.prompt }}</p>

          <div class="mt-4 flex items-center gap-1 font-bold text-[#67917b]">
            Aufgabe öffnen <v-icon icon="mdi-arrow-right" size="18" />
          </div>
        </router-link>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
  import type { QuizType } from '@/data/quizzes'
  import AwarityMascot from '@/components/layout/AwarityMascot.vue'
  import { modules, quizzes } from '@/data/quizzes'

  const typeIcons: Record<QuizType, string> = {
    'sort': 'mdi-sort',
    'log-select': 'mdi-text-search',
    'bucket': 'mdi-tray-arrow-down',
    'timeline': 'mdi-timeline-clock-outline',
  }
</script>

<style scoped>
.hero {
  padding-top: 3rem;
  text-align: center;
}

.hero-title {
  font-size: 4rem;
  font-weight: 700;
  color: #103a51;
  line-height: 1;
}

.mod-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #67917b;
  color: #fff;
}

.quiz-card {
  display: block;
  padding: 1.75rem;
  border-radius: 25px;
  background: #fcf9e7;
  color: #103a51;
  border: 2px solid transparent;
  box-shadow: 0 5px #e8d89a;
  transition: transform .15s, border-color .15s;
}

.quiz-card:hover {
  transform: translateY(-3px);
  border-color: #67917b;
}

.type-chip {
  background: #f6ebb9 !important;
  color: #103a51 !important;
  border: 1px solid #e8d89a;
}

@media (max-width: 667px) {
  .hero-title { font-size: 3rem; }
}
</style>
