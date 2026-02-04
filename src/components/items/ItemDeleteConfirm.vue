<script setup lang="ts">
import type { CollectionItem } from '@/types/collection'

defineProps<{
  item: CollectionItem
  loading?: boolean
}>()

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()
</script>

<template>
  <div class="modal-overlay" @click.self="emit('cancel')">
    <div class="modal">
      <h3>Confirm Delete</h3>
      <p>Are you sure you want to delete this item?</p>
      <div class="item-preview">
        <div v-for="(value, key) in item.values" :key="key" class="field">
          <span class="label">{{ key }}:</span>
          <span class="value">{{ value ?? '-' }}</span>
        </div>
      </div>
      <div class="actions">
        <button @click="emit('cancel')" :disabled="loading" class="cancel-button">Cancel</button>
        <button @click="emit('confirm')" :disabled="loading" class="confirm-button">
          {{ loading ? 'Deleting...' : 'Delete' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.modal h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
}

.modal p {
  margin: 0 0 1rem 0;
  color: #666;
}

.item-preview {
  background: #f8f9fa;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
}

.field {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.field:last-child {
  margin-bottom: 0;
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
  gap: 1rem;
}

.cancel-button,
.confirm-button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
}

.cancel-button {
  background: #e0e0e0;
  color: #333;
}

.cancel-button:hover:not(:disabled) {
  background: #d0d0d0;
}

.confirm-button {
  background: #dc3545;
  color: white;
}

.confirm-button:hover:not(:disabled) {
  background: #c82333;
}

.cancel-button:disabled,
.confirm-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
