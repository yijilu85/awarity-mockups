<template>
  <svg
    aria-hidden="true"
    class="awarity-logo"
    :height="size"
    viewBox="0 0 64 44"
    :width="size * 64 / 44"
  >
    <circle class="back" cx="22" cy="22" r="20" />
    <circle class="front" cx="42" cy="23" r="19" />

    <ellipse
      class="eye"
      cx="35"
      cy="20"
      rx="5"
      ry="6"
    />

    <ellipse
      class="eye"
      cx="49"
      cy="20"
      rx="5"
      ry="6"
    />

    <circle class="pupil" cx="36.5" cy="21.5" r="2.2" />
    <circle class="pupil" cx="50.5" cy="21.5" r="2.2" />
  </svg>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{ size?: number }>(), { size: 40 })
</script>

<style scoped>
.back { fill: #67917b; }
.front { fill: #e3a328; }
.eye { fill: #fcf9e7; stroke: #103a51; stroke-width: 2; }
.pupil { fill: #103a51; }
</style>
