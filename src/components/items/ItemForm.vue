<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Collection, CollectionItem, CreateItemDto, UpdateItemDto } from '@/types/collection'

const props = defineProps<{
  collection: Collection
  item?: CollectionItem
  loading?: boolean
}>()

const emit = defineEmits<{
  submit: [data: CreateItemDto | UpdateItemDto]
  cancel: []
}>()

const formData = ref<Record<string, string | number | null>>({})

function initializeForm() {
  if (props.item) {
    formData.value = { ...props.item.values }
  } else {
    formData.value = {}
    props.collection.fields.forEach((field) => {
      formData.value[field.key] = null
    })
  }
}

initializeForm()

watch(() => props.item, initializeForm)

function handleSubmit() {
  const values: Record<string, string | number | null> = {}

  for (const field of props.collection.fields) {
    const value = formData.value[field.key]

    if (field.required && (value === null || value === '')) {
      alert(`${field.label} is required`)
      return
    }

    if (value === '' || value === undefined) {
      values[field.key] = null
    } else if (field.type === 'number' && value !== null) {
      values[field.key] = Number(value)
    } else {
      values[field.key] = value
    }
  }

  emit('submit', { values })
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="item-form">
    <div v-for="field in collection.fields" :key="field.key" class="form-field">
      <label :for="field.key">
        {{ field.label }}
        <span v-if="field.required" class="required">*</span>
      </label>

      <input
        v-if="field.type === 'text'"
        :id="field.key"
        v-model="formData[field.key]"
        type="text"
        :placeholder="field.placeholder"
        :required="field.required"
      />

      <input
        v-else-if="field.type === 'number'"
        :id="field.key"
        v-model.number="formData[field.key]"
        type="number"
        :placeholder="field.placeholder"
        :required="field.required"
      />

      <textarea
        v-else-if="field.type === 'textarea'"
        :id="field.key"
        v-model="formData[field.key]"
        :placeholder="field.placeholder"
        :required="field.required"
        rows="3"
      ></textarea>

      <select
        v-else-if="field.type === 'select'"
        :id="field.key"
        v-model="formData[field.key]"
        :required="field.required"
      >
        <option :value="null">-- Select --</option>
        <option v-for="option in field.options" :key="option" :value="option">
          {{ option }}
        </option>
      </select>
    </div>

    <div class="form-actions">
      <button type="button" @click="emit('cancel')" :disabled="loading" class="cancel-button">
        Cancel
      </button>
      <button type="submit" :disabled="loading" class="submit-button">
        {{ loading ? 'Saving...' : item ? 'Update' : 'Create' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.item-form {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.form-field {
  margin-bottom: 1.25rem;
}

.form-field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2c3e50;
}

.required {
  color: #dc3545;
}

.form-field input,
.form-field textarea,
.form-field select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 1rem;
  font-family: inherit;
}

.form-field input:focus,
.form-field textarea:focus,
.form-field select:focus {
  outline: none;
  border-color: #42b983;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e0e0e0;
}

.cancel-button,
.submit-button {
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

.submit-button {
  background: #42b983;
  color: white;
}

.submit-button:hover:not(:disabled) {
  background: #359268;
}

.cancel-button:disabled,
.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
