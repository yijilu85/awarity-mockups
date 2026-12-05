<template>
  <div class="pt-8">
    <component :is="component" v-if="quiz && component" :key="quiz.id" :quiz="quiz" />

    <div v-else class="form-container mt-12 text-center">
      <h1 class="section-title mb-4">Aufgabe nicht gefunden</h1>
      <v-btn class="btn-green" to="/">Zur Übersicht</v-btn>
    </div>
  </div>
</template>

<script lang="ts" setup>
  import type { QuizType } from '@/data/quizzes'
  import type { Component } from 'vue'
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import BucketTask from '@/components/quiz/BucketTask.vue'
  import LogSelectTask from '@/components/quiz/LogSelectTask.vue'
  import SortTask from '@/components/quiz/SortTask.vue'
  import TimelineTask from '@/components/quiz/TimelineTask.vue'
  import { getQuiz } from '@/data/quizzes'

  const components: Record<QuizType, Component> = {
    'sort': SortTask,
    'log-select': LogSelectTask,
    'bucket': BucketTask,
    'timeline': TimelineTask,
  }

  const route = useRoute()
  const quiz = computed(() => getQuiz(String(route.params.id)))
  const component = computed(() => quiz.value ? components[quiz.value.type] : null)
</script>
