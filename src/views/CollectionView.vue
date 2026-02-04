<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useCollectionsStore } from '@/stores/collections'
import { useItemsStore } from '@/stores/items'
import CollectionHeader from '@/components/collections/CollectionHeader.vue'
import SearchBar from '@/components/search/SearchBar.vue'
import FilterPanel from '@/components/search/FilterPanel.vue'
import ItemList from '@/components/items/ItemList.vue'
import ItemForm from '@/components/items/ItemForm.vue'
import ItemDeleteConfirm from '@/components/items/ItemDeleteConfirm.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import type { CollectionItem, CreateItemDto, UpdateItemDto } from '@/types/collection'

const route = useRoute()
const collectionsStore = useCollectionsStore()
const itemsStore = useItemsStore()

const showForm = ref(false)
const editingItem = ref<CollectionItem | undefined>(undefined)
const deletingItem = ref<CollectionItem | undefined>(undefined)

const collectionId = computed(() => route.params.id as string)
const collection = computed(() => collectionsStore.collectionById(collectionId.value))

onMounted(async () => {
  if (collectionsStore.collections.length === 0) {
    await collectionsStore.fetchCollections()
  }
  collectionsStore.setActiveCollection(collectionId.value)
  await itemsStore.fetchItems(collectionId.value)
})

function openCreateForm() {
  editingItem.value = undefined
  showForm.value = true
}

function openEditForm(item: CollectionItem) {
  editingItem.value = item
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editingItem.value = undefined
}

async function handleSubmit(data: CreateItemDto | UpdateItemDto) {
  if (!collection.value) return

  if (editingItem.value) {
    await itemsStore.updateItem(collection.value.id, editingItem.value.id, data as UpdateItemDto)
  } else {
    await itemsStore.createItem(collection.value.id, data as CreateItemDto)
  }
  closeForm()
}

function openDeleteConfirm(item: CollectionItem) {
  deletingItem.value = item
}

function closeDeleteConfirm() {
  deletingItem.value = undefined
}

async function confirmDelete() {
  if (!deletingItem.value || !collection.value) return
  await itemsStore.deleteItem(collection.value.id, deletingItem.value.id)
  closeDeleteConfirm()
}
</script>

<template>
  <div class="collection-view">
    <div class="container">
      <LoadingSpinner v-if="collectionsStore.loading" message="Loading collection..." />

      <div v-else-if="!collection" class="error">Collection not found</div>

      <template v-else>
        <div v-if="showForm" class="form-section">
          <h3>{{ editingItem ? 'Edit Item' : 'Add New Item' }}</h3>
          <ItemForm
            :collection="collection"
            :item="editingItem"
            :loading="itemsStore.loading"
            @submit="handleSubmit"
            @cancel="closeForm"
          />
        </div>

        <div v-else class="layout">
          <aside class="sidebar">
            <CollectionHeader :collection="collection" :item-count="itemsStore.items.length" />

            <button @click="openCreateForm" class="add-button">Add Item</button>

            <div class="search-section">
              <SearchBar
                v-model="itemsStore.searchQuery"
                placeholder="Search items..."
              />
            </div>

            <FilterPanel
              :collection="collection"
              :filters="itemsStore.filters"
              @update:filters="(f) => (itemsStore.filters = f)"
              @clear="itemsStore.clearFilters"
            />
          </aside>

          <main class="main-content">
            <LoadingSpinner v-if="itemsStore.loading" message="Loading items..." />

            <EmptyState
              v-else-if="itemsStore.filteredItems.length === 0"
              :message="
                itemsStore.items.length === 0
                  ? 'No items yet'
                  : 'No items match your search'
              "
              :action-text="itemsStore.items.length === 0 ? 'Add First Item' : undefined"
              @action="openCreateForm"
            />

            <ItemList
              v-else
              :items="itemsStore.filteredItems"
              @select="openEditForm"
              @delete="openDeleteConfirm"
            />
          </main>
        </div>
      </template>

      <ItemDeleteConfirm
        v-if="deletingItem"
        :item="deletingItem"
        :loading="itemsStore.loading"
        @confirm="confirmDelete"
        @cancel="closeDeleteConfirm"
      />
    </div>
  </div>
</template>

<style scoped>
.collection-view {
  padding: 2rem 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1rem;
}

.error {
  padding: 1rem;
  background: #f8d7da;
  color: #721c24;
  border-radius: 4px;
  text-align: center;
}

.form-section {
  max-width: 600px;
  margin: 0 auto 2rem;
}

.form-section h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
}

.layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 2rem;
  align-items: start;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  position: sticky;
  top: 1rem;
}

.add-button {
  background: #42b983;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  width: 100%;
}

.add-button:hover {
  background: #359268;
}

.search-section {
  background: white;
  padding: 1rem;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.main-content {
  min-height: 400px;
}

@media (max-width: 768px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: static;
  }
}
</style>
