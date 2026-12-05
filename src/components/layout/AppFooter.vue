<template>
  <footer class="footer">
    <div class="bg" />

    <div class="text">
      <AwarityMascot :size="36" />
      <p>Awarity · Quiz-Mockups</p>
    </div>
  </footer>
</template>

<script lang="ts" setup>
  import AwarityMascot from './AwarityMascot.vue'
</script>

<style scoped>
/* Navy-Halbkreis wie im Footer der Awarity-Seite */
.footer {
  position: relative;
  margin-top: 4rem;
  max-width: 1200px;
  margin-inline: auto;
  pointer-events: none;
}

.bg {
  width: 100%;
  max-width: 1132px;
  aspect-ratio: 1132 / 211;
  margin: 0 auto;
  background-color: #103a51;
  mask-image: url("data:image/svg+xml,%3Csvg width='1132' viewBox='0 0 1132 211' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' d='M0.216797 211H1131.78C980.201 79.5496 782.39 0 566 0C349.609 0 151.799 79.5496 0.216797 211Z' fill='black' /%3E%3C/svg%3E");
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
}

.text {
  position: absolute;
  top: 72%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: .75rem;
  white-space: nowrap;
}

.text p {
  margin: 0;
  color: #fff;
  font-weight: 700;
}

@media (max-width: 667px) {
  .footer { margin-top: 2rem; }
  .text { top: 65%; font-size: .85rem; }
}
</style>
