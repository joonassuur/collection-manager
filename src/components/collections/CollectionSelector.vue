<script setup lang="ts">
import { ref } from 'vue'
import type { Collection } from '@/types/collection'

defineProps<{
  collections: Collection[]
  activeId?: string | null
}>()

const emit = defineEmits<{
  (e: 'select', collection: Collection): void
  (e: 'add', name: string): void
  (e: 'delete', collection: Collection): void
}>()

const showAddForm = ref(false)
const newCollectionName = ref('')

function handleAdd() {
  if (!newCollectionName.value.trim()) return
  emit('add', newCollectionName.value.trim())
  newCollectionName.value = ''
  showAddForm.value = false
}

function handleDelete(collection: Collection, event: Event) {
  event.stopPropagation()
  if (confirm(`Delete collection "${collection.name}"? All items will be lost.`)) {
    emit('delete', collection)
  }
}
</script>

<template>
  <div class="collection-selector">
    <div
      v-for="collection in collections"
      :key="collection.id"
      :class="['collection-card', { active: collection.id === activeId }]"
      @click="emit('select', collection)"
    >
      <button
        class="delete-btn"
        @click="handleDelete(collection, $event)"
        title="Delete collection"
      >
        &times;
      </button>
      <div class="icon">📦</div>
      <h3>{{ collection.name }}</h3>
      <p class="owner">{{ collection.owner }}'s collection</p>
    </div>

    <div v-if="showAddForm" class="collection-card add-form">
      <input
        v-model="newCollectionName"
        type="text"
        placeholder="Collection name"
        @keyup.enter="handleAdd"
        @keyup.esc="showAddForm = false"
        autofocus
      />
      <div class="form-actions">
        <button @click="handleAdd" class="save-btn" :disabled="!newCollectionName.trim()">Add</button>
        <button @click="showAddForm = false" class="cancel-btn">Cancel</button>
      </div>
    </div>

    <div v-else class="collection-card add-card" @click="showAddForm = true">
      <div class="add-icon">+</div>
      <h3>Add Collection</h3>
    </div>
  </div>
</template>

<style scoped>
.collection-selector {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1.5rem;
  padding: 1rem 0;
}

.collection-card {
  position: relative;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 1.5rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.collection-card:hover {
  border-color: #42b983;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.collection-card.active {
  border-color: #42b983;
  background: #f0fdf4;
}

.delete-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: #999;
  font-size: 1.25rem;
  cursor: pointer;
  border-radius: 50%;
  opacity: 0;
  transition: all 0.2s;
}

.collection-card:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  background: #f8d7da;
  color: #dc3545;
}

.icon {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
}

.collection-card h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.125rem;
  color: #2c3e50;
}

.owner {
  margin: 0;
  color: #666;
  font-size: 0.875rem;
}

.add-card {
  border-style: dashed;
  color: #666;
}

.add-card:hover {
  border-color: #42b983;
  color: #42b983;
}

.add-icon {
  font-size: 2.5rem;
  color: #ccc;
  margin-bottom: 0.75rem;
  transition: color 0.2s;
}

.add-card:hover .add-icon {
  color: #42b983;
}

.add-form {
  cursor: default;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.add-form input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  text-align: center;
}

.form-actions {
  display: flex;
  gap: 0.5rem;
}

.save-btn,
.cancel-btn {
  padding: 0.25rem 0.75rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
}

.save-btn {
  background: #42b983;
  color: white;
}

.save-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.cancel-btn {
  background: #e0e0e0;
}
</style>
