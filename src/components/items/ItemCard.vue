<script setup lang="ts">
import type { CollectionItem } from '@/types/collection'

defineProps<{
  item: CollectionItem
}>()

const emit = defineEmits<{
  delete: []
}>()

function handleDelete(event: Event) {
  event.stopPropagation()
  emit('delete')
}
</script>

<template>
  <div class="item-card">
    <div class="content">
      <div v-for="(value, key) in item.values" :key="key" class="field">
        <span class="label">{{ key }}:</span>
        <span class="value">{{ value ?? '-' }}</span>
      </div>
    </div>
    <div class="actions">
      <button @click="handleDelete" class="delete-button">Delete</button>
    </div>
  </div>
</template>

<style scoped>
.item-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
}

.item-card:hover {
  border-color: #42b983;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.content {
  margin-bottom: 1rem;
}

.field {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.label {
  font-weight: 600;
  color: #2c3e50;
  text-transform: capitalize;
  min-width: 100px;
}

.value {
  color: #666;
}

.actions {
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid #f0f0f0;
  padding-top: 0.75rem;
}

.delete-button {
  background: #dc3545;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-size: 0.875rem;
  cursor: pointer;
}

.delete-button:hover {
  background: #c82333;
}
</style>
