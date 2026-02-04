<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCollectionsStore } from '@/stores/collections'
import { useItemsStore } from '@/stores/items'
import ItemForm from '@/components/items/ItemForm.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import type { CreateItemDto, UpdateItemDto } from '@/types/collection'

const route = useRoute()
const router = useRouter()
const collectionsStore = useCollectionsStore()
const itemsStore = useItemsStore()

const item = ref()
const loading = ref(false)

const collectionId = computed(() => route.params.id as string)
const itemId = computed(() => route.params.itemId as string)
const collection = computed(() => collectionsStore.collectionById(collectionId.value))

onMounted(async () => {
  if (collectionsStore.collections.length === 0) {
    await collectionsStore.fetchCollections()
  }
  collectionsStore.setActiveCollection(collectionId.value)

  loading.value = true
  try {
    item.value = await itemsStore.getItem(collectionId.value, itemId.value)
  } catch (error) {
    console.error('Failed to load item:', error)
  } finally {
    loading.value = false
  }
})

async function handleSubmit(data: CreateItemDto | UpdateItemDto) {
  if (!collection.value || !item.value) return

  await itemsStore.updateItem(collection.value.id, item.value.id, data as UpdateItemDto)
  router.push({ name: 'collection', params: { id: collection.value.id } })
}

function handleCancel() {
  if (collection.value) {
    router.push({ name: 'collection', params: { id: collection.value.id } })
  } else {
    router.push({ name: 'home' })
  }
}
</script>

<template>
  <div class="item-detail-view">
    <div class="container">
      <LoadingSpinner v-if="loading || collectionsStore.loading" message="Loading..." />

      <div v-else-if="!collection || !item" class="error">Item not found</div>

      <template v-else>
        <div class="header">
          <h2>Edit Item</h2>
          <button @click="handleCancel" class="back-button">Back to Collection</button>
        </div>

        <ItemForm
          :collection="collection"
          :item="item"
          :loading="itemsStore.loading"
          @submit="handleSubmit"
          @cancel="handleCancel"
        />
      </template>
    </div>
  </div>
</template>

<style scoped>
.item-detail-view {
  padding: 2rem 0;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 1rem;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.header h2 {
  margin: 0;
  color: #2c3e50;
}

.back-button {
  background: #e0e0e0;
  color: #333;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
}

.back-button:hover {
  background: #d0d0d0;
}

.error {
  padding: 1rem;
  background: #f8d7da;
  color: #721c24;
  border-radius: 4px;
  text-align: center;
}
</style>
