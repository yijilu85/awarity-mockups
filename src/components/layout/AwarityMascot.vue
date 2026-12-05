<template>
  <svg
    aria-hidden="true"
    class="awarity-mascot"
    :height="size"
    viewBox="86 38 214 188"
    :width="size * 214 / 188"
  >
    <!-- grüner Schatten -->
    <circle class="shadow" cx="164" cy="134" r="70" />
    <circle class="shadow" cx="236" cy="97" r="46" />
    <!-- Körper -->
    <circle class="body" cx="164" cy="128" r="70" />
    <circle class="body" cx="236" cy="91" r="46" />
    <!-- Augen -->
    <circle class="eye" cx="201" cy="75" r="19" />
    <circle class="eye" cx="270" cy="75" r="19" />
    <!-- Beine -->
    <path class="leg" d="M147 181 Q139 196 136 214 M136 214 q-5 -1 -8 3 M136 214 q5 -1 6 3" />
    <path class="leg" d="M179 181 Q187 196 190 214 M190 214 q-5 -1 -6 3 M190 214 q5 -1 8 3" />
  </svg>
</template>

<script lang="ts" setup>
  withDefaults(defineProps<{ size?: number }>(), { size: 40 })
</script>

<style scoped>
.shadow { fill: #67917b; }
.body { fill: #daa545; }
.eye { fill: #fcf9e7; stroke: #103a51; stroke-width: 4; }
.leg { fill: none; stroke: #103a51; stroke-width: 4; stroke-linecap: round; }
</style>
