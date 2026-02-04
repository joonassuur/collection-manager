<script setup lang="ts">
import type { Collection } from '@/types/collection'

const props = defineProps<{
  collection: Collection
  filters: Record<string, string | number>
}>()

const emit = defineEmits<{
  'update:filters': [filters: Record<string, string | number>]
  clear: []
}>()

function setFilter(key: string, value: string) {
  const newFilters = { ...props.filters }
  if (value === '') {
    delete newFilters[key]
  } else {
    newFilters[key] = value
  }
  emit('update:filters', newFilters)
}

function clearAllFilters() {
  emit('clear')
}

const filterableFields = props.collection.fields.filter((f) => f.type === 'select')
</script>

<template>
  <div v-if="filterableFields.length > 0" class="filter-panel">
    <div class="header">
      <h4>Filters</h4>
      <button
        v-if="Object.keys(filters).length > 0"
        @click="clearAllFilters"
        class="clear-button"
      >
        Clear All
      </button>
    </div>

    <div class="filters">
      <div v-for="field in filterableFields" :key="field.key" class="filter-field">
        <label :for="`filter-${field.key}`">{{ field.label }}</label>
        <select
          :id="`filter-${field.key}`"
          :value="filters[field.key] || ''"
          @change="setFilter(field.key, ($event.target as HTMLSelectElement).value)"
        >
          <option value="">All</option>
          <option v-for="option in field.options" :key="option" :value="option">
            {{ option }}
          </option>
        </select>
      </div>
    </div>
  </div>
</template>

<style scoped>
.filter-panel {
  background: white;
  padding: 1rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.header h4 {
  margin: 0;
  color: #2c3e50;
  font-size: 1rem;
}

.clear-button {
  background: none;
  border: none;
  color: #42b983;
  cursor: pointer;
  font-size: 0.875rem;
  text-decoration: underline;
}

.clear-button:hover {
  color: #359268;
}

.filters {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
}

.filter-field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2c3e50;
  font-size: 0.875rem;
}

.filter-field select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 0.875rem;
}

.filter-field select:focus {
  outline: none;
  border-color: #42b983;
}
</style>
