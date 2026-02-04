import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Collection, CreateCollectionDto } from '@/types/collection'
import { createApiClient } from '@/api/client'

const apiClient = createApiClient()

export const useCollectionsStore = defineStore('collections', () => {
  const collections = ref<Collection[]>([])
  const activeCollectionId = ref<string | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const activeCollection = computed(() => {
    if (!activeCollectionId.value) return null
    return collections.value.find((c) => c.id === activeCollectionId.value) || null
  })

  const collectionById = computed(() => {
    return (id: string) => collections.value.find((c) => c.id === id)
  })

  async function fetchCollections() {
    loading.value = true
    error.value = null
    try {
      collections.value = await apiClient.getCollections()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch collections'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function createCollection(data: CreateCollectionDto) {
    loading.value = true
    error.value = null
    try {
      const newCollection = await apiClient.createCollection(data)
      collections.value.push(newCollection)
      return newCollection
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create collection'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function deleteCollection(id: string) {
    loading.value = true
    error.value = null
    try {
      await apiClient.deleteCollection(id)
      collections.value = collections.value.filter((c) => c.id !== id)
      if (activeCollectionId.value === id) {
        activeCollectionId.value = null
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete collection'
      throw e
    } finally {
      loading.value = false
    }
  }

  function setActiveCollection(id: string | null) {
    activeCollectionId.value = id
  }

  return {
    collections,
    activeCollectionId,
    loading,
    error,
    activeCollection,
    collectionById,
    fetchCollections,
    createCollection,
    deleteCollection,
    setActiveCollection,
  }
})
