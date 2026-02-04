<script setup lang="ts">
import { ref } from 'vue'
import type { User } from '@/types/collection'

const props = defineProps<{
  users: User[]
  activeId: string | null
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'select', user: User): void
  (e: 'add', name: string): void
  (e: 'delete', user: User): void
}>()

const showAddForm = ref(false)
const newUserName = ref('')

function handleAdd() {
  if (!newUserName.value.trim()) return
  emit('add', newUserName.value.trim())
  newUserName.value = ''
  showAddForm.value = false
}

function handleDelete(user: User, event: Event) {
  event.stopPropagation()
  if (confirm(`Delete user "${user.name}"? Their collections will remain.`)) {
    emit('delete', user)
  }
}
</script>

<template>
  <div class="user-selector">
    <div class="users-grid">
      <div
        v-for="user in props.users"
        :key="user.id"
        class="user-card"
        :class="{ active: user.id === props.activeId }"
        @click="emit('select', user)"
      >
        <div class="user-avatar">{{ user.name.charAt(0).toUpperCase() }}</div>
        <div class="user-name">{{ user.name }}</div>
        <button
          class="delete-btn"
          @click="handleDelete(user, $event)"
          title="Delete user"
        >
          &times;
        </button>
      </div>

      <div v-if="showAddForm" class="user-card add-form">
        <input
          v-model="newUserName"
          type="text"
          placeholder="Name"
          @keyup.enter="handleAdd"
          @keyup.esc="showAddForm = false"
          autofocus
        />
        <div class="form-actions">
          <button @click="handleAdd" class="save-btn" :disabled="!newUserName.trim()">Add</button>
          <button @click="showAddForm = false" class="cancel-btn">Cancel</button>
        </div>
      </div>

      <div v-else class="user-card add-card" @click="showAddForm = true">
        <div class="add-icon">+</div>
        <div class="user-name">Add User</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.user-selector {
  width: 100%;
}

.users-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: center;
}

.user-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1.5rem;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
  min-width: 120px;
}

.user-card:hover {
  border-color: #42b983;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.user-card.active {
  border-color: #42b983;
  background: #f0faf6;
}

.user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #42b983;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
}

.user-name {
  font-weight: 500;
  color: #2c3e50;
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

.user-card:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  background: #f8d7da;
  color: #dc3545;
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
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #e0e0e0;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  transition: all 0.2s;
}

.add-card:hover .add-icon {
  background: #42b983;
  color: white;
}

.add-form {
  cursor: default;
}

.add-form input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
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
