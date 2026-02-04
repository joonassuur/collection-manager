import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CollectionItem, CreateItemDto, UpdateItemDto } from '@/types/collection'
import { createApiClient } from '@/api/client'

const apiClient = createApiClient()

export const useItemsStore = defineStore('items', () => {
  const items = ref<CollectionItem[]>([])
  const searchQuery = ref('')
  const filters = ref<Record<string, string | number>>({})
  const loading = ref(false)
  const error = ref<string | null>(null)

  const filteredItems = computed(() => {
    let results = [...items.value]

    // Apply text search
    if (searchQuery.value.trim()) {
      const term = searchQuery.value.toLowerCase()
      results = results.filter((item) => {
        return Object.values(item.values).some((value) => {
          if (value == null) return false
          return String(value).toLowerCase().includes(term)
        })
      })
    }

    // Apply field filters
    if (Object.keys(filters.value).length > 0) {
      results = results.filter((item) => {
        return Object.entries(filters.value).every(([key, filterValue]) => {
          const itemValue = item.values[key]
          if (itemValue == null) return false
          return String(itemValue).toLowerCase() === String(filterValue).toLowerCase()
        })
      })
    }

    return results
  })

  async function fetchItems(collectionId: string) {
    loading.value = true
    error.value = null
    try {
      items.value = await apiClient.getItems(collectionId)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch items'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function getItem(collectionId: string, itemId: string) {
    loading.value = true
    error.value = null
    try {
      const item = await apiClient.getItem(collectionId, itemId)
      return item
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch item'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function createItem(collectionId: string, data: CreateItemDto) {
    loading.value = true
    error.value = null
    try {
      const newItem = await apiClient.createItem(collectionId, data)
      items.value.push(newItem)
      return newItem
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create item'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function updateItem(collectionId: string, itemId: string, data: UpdateItemDto) {
    loading.value = true
    error.value = null
    try {
      const updatedItem = await apiClient.updateItem(collectionId, itemId, data)
      const index = items.value.findIndex((i) => i.id === itemId)
      if (index !== -1) {
        items.value[index] = updatedItem
      }
      return updatedItem
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to update item'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function deleteItem(collectionId: string, itemId: string) {
    loading.value = true
    error.value = null
    try {
      await apiClient.deleteItem(collectionId, itemId)
      items.value = items.value.filter((i) => i.id !== itemId)
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete item'
      throw e
    } finally {
      loading.value = false
    }
  }

  function setSearchQuery(query: string) {
    searchQuery.value = query
  }

  function setFilter(key: string, value: string | number) {
    filters.value[key] = value
  }

  function clearFilters() {
    filters.value = {}
    searchQuery.value = ''
  }

  function resetState() {
    items.value = []
    searchQuery.value = ''
    filters.value = {}
    loading.value = false
    error.value = null
  }

  return {
    items,
    searchQuery,
    filters,
    loading,
    error,
    filteredItems,
    fetchItems,
    getItem,
    createItem,
    updateItem,
    deleteItem,
    setSearchQuery,
    setFilter,
    clearFilters,
    resetState,
  }
})
