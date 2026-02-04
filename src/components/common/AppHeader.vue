<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useUsersStore } from '@/stores/users'

defineProps<{
  title?: string
}>()

const usersStore = useUsersStore()

function switchUser() {
  usersStore.setActiveUser(null)
}
</script>

<template>
  <header class="app-header">
    <div class="container">
      <RouterLink to="/" class="logo">
        <h1>{{ title || 'Collection Manager' }}</h1>
      </RouterLink>

      <div v-if="usersStore.activeUser" class="user-info">
        <span class="user-name">{{ usersStore.activeUser.name }}</span>
        <RouterLink to="/" class="switch-link" @click="switchUser">
          Switch User
        </RouterLink>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background: #2c3e50;
  color: white;
  padding: 1rem 0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  text-decoration: none;
  color: white;
}

.logo h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.logo:hover h1 {
  opacity: 0.9;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-name {
  font-weight: 500;
}

.switch-link {
  color: #42b983;
  text-decoration: none;
  font-size: 0.875rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid #42b983;
  border-radius: 4px;
  transition: all 0.2s;
}

.switch-link:hover {
  background: #42b983;
  color: white;
}
</style>
