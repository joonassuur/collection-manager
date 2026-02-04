import { ref, computed } from 'vue'
import type { CollectionItem } from '@/types/collection'

export function useSearch(items: CollectionItem[]) {
  const searchQuery = ref('')
  const filters = ref<Record<string, string | number>>({})

  const filteredItems = computed(() => {
    let results = [...items]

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

  function setFilter(key: string, value: string | number) {
    filters.value[key] = value
  }

  function clearFilter(key: string) {
    delete filters.value[key]
  }

  function clearAllFilters() {
    filters.value = {}
    searchQuery.value = ''
  }

  return {
    searchQuery,
    filters,
    filteredItems,
    setFilter,
    clearFilter,
    clearAllFilters,
  }
}
