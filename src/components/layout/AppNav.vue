<template>
  <header class="mx-auto flex w-full max-w-[1200px] items-center gap-2 px-4 pt-4 md:px-8">
    <router-link class="flex items-center gap-2 no-underline" to="/">
      <AwarityMascot :size="44" />
      <span class="brand">Awarity</span>
    </router-link>

    <v-spacer />

    <v-btn class="nav-btn" to="/" variant="text">Übersicht</v-btn>

    <v-menu location="bottom end">
      <template #activator="{ props }">
        <v-btn v-bind="props" append-icon="mdi-chevron-down" class="nav-btn" variant="text">
          Aufgaben
        </v-btn>
      </template>

      <v-list bg-color="surface" class="py-2" rounded="xl">
        <template v-for="mod in modules" :key="mod.id">
          <v-list-subheader class="font-bold">{{ mod.title }}</v-list-subheader>

          <v-list-item
            v-for="q in quizzes.filter(q => q.moduleId === mod.id)"
            :key="q.id"
            :title="`Aufgabe ${q.number}: ${q.title}`"
            :to="`/quiz/${q.id}`"
          />
        </template>
      </v-list>
    </v-menu>
  </header>
</template>

<script lang="ts" setup>
  import { modules, quizzes } from '@/data/quizzes'
  import AwarityMascot from './AwarityMascot.vue'
</script>

<style scoped>
.brand {
  font-size: 1.5rem;
  font-weight: 700;
  color: #103a51;
}

.nav-btn {
  color: #103a51;
  font-size: 1.05rem;
}
</style>
