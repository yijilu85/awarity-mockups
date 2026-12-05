<template>
  <v-app>
    <v-main>
      <AppNav />

      <div class="mx-auto w-full max-w-[1200px] px-4 md:px-8">
        <router-view />
      </div>

      <AppFooter />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
  import AppFooter from '@/components/layout/AppFooter.vue'
  import AppNav from '@/components/layout/AppNav.vue'
</script>
