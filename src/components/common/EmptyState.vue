<script setup lang="ts">
defineProps<{
  message?: string
  actionText?: string
}>()

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="empty-state">
    <p class="message">{{ message || 'No items found' }}</p>
    <button v-if="actionText" @click="emit('action')" class="action-button">
      {{ actionText }}
    </button>
  </div>
</template>

<style scoped>
.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: #666;
}

.message {
  font-size: 1.125rem;
  margin-bottom: 1rem;
}

.action-button {
  background: #42b983;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
}

.action-button:hover {
  background: #359268;
}
</style>
