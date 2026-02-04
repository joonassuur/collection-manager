<script setup lang="ts">
import type { CollectionItem } from '@/types/collection'
import ItemCard from './ItemCard.vue'

defineProps<{
  items: CollectionItem[]
  loading?: boolean
}>()

const emit = defineEmits<{
  select: [item: CollectionItem]
  delete: [item: CollectionItem]
}>()
</script>

<template>
  <div class="item-list">
    <ItemCard
      v-for="item in items"
      :key="item.id"
      :item="item"
      @click="emit('select', item)"
      @delete="emit('delete', item)"
    />
  </div>
</template>

<style scoped>
.item-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
}
</style>
