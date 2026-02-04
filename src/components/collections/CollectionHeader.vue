<script setup lang="ts">
import type { Collection } from '@/types/collection'

defineProps<{
  collection: Collection
  itemCount?: number
}>()
</script>

<template>
  <div class="collection-header">
    <div>
      <h2>{{ collection.name }}</h2>
      <p class="meta">{{ collection.owner }}'s collection</p>
      <p v-if="itemCount !== undefined" class="count">{{ itemCount }} items</p>
    </div>
  </div>
</template>

<style scoped>
.collection-header {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.collection-header h2 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.meta {
  margin: 0 0 0.25rem 0;
  color: #666;
  font-size: 0.875rem;
}

.count {
  margin: 0;
  color: #42b983;
  font-weight: 600;
  font-size: 0.875rem;
}
</style>
