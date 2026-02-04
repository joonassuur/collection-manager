<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from './components/common/AppHeader.vue'
</script>

<template>
  <div id="app">
    <AppHeader title="Collection Manager" />
    <main>
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
#app {
  min-height: 100vh;
  background: #f5f5f5;
}

main {
  min-height: calc(100vh - 80px);
}
</style>
