import { describe, it, expect } from 'vitest'
import { useSearch } from '@/composables/useSearch'
import type { CollectionItem } from '@/types/collection'

describe('useSearch composable', () => {
  const mockItems: CollectionItem[] = [
    {
      id: 'vinyl-1',
      collectionId: 'vinyl',
      values: {
        artist: 'Pink Floyd',
        title: 'The Dark Side of the Moon',
        year: 1973,
        source: 'Record store',
        notes: 'Excellent condition',
      },
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
    },
    {
      id: 'vinyl-2',
      collectionId: 'vinyl',
      values: {
        artist: 'The Beatles',
        title: 'Abbey Road',
        year: 1969,
        source: 'Gift',
        notes: null,
      },
      createdAt: '2024-01-16T14:20:00Z',
      updatedAt: '2024-01-16T14:20:00Z',
    },
    {
      id: 'vinyl-3',
      collectionId: 'vinyl',
      values: {
        artist: 'Radiohead',
        title: 'OK Computer',
        year: 1997,
        source: 'Online marketplace',
        notes: 'Reissue, near mint',
      },
      createdAt: '2024-01-20T09:15:00Z',
      updatedAt: '2024-01-20T09:15:00Z',
    },
  ]

  it('returns all items when no search query or filters', () => {
    const { filteredItems } = useSearch(mockItems)

    expect(filteredItems.value).toEqual(mockItems)
  })

  it('filters items by text search query', () => {
    const { searchQuery, filteredItems } = useSearch(mockItems)

    searchQuery.value = 'beatles'

    expect(filteredItems.value).toHaveLength(1)
    expect(filteredItems.value[0].id).toBe('vinyl-2')
  })

  it('performs case-insensitive text search', () => {
    const { searchQuery, filteredItems } = useSearch(mockItems)

    searchQuery.value = 'PINK FLOYD'

    expect(filteredItems.value).toHaveLength(1)
    expect(filteredItems.value[0].id).toBe('vinyl-1')
  })

  it('searches across all field values', () => {
    const { searchQuery, filteredItems } = useSearch(mockItems)

    searchQuery.value = 'record store'

    expect(filteredItems.value).toHaveLength(1)
    expect(filteredItems.value[0].id).toBe('vinyl-1')
  })

  it('returns empty array when search has no matches', () => {
    const { searchQuery, filteredItems } = useSearch(mockItems)

    searchQuery.value = 'nonexistent'

    expect(filteredItems.value).toHaveLength(0)
  })

  it('ignores null values in text search', () => {
    const { searchQuery, filteredItems } = useSearch(mockItems)

    searchQuery.value = 'null'

    expect(filteredItems.value).toHaveLength(0)
  })

  it('ignores whitespace-only search query', () => {
    const { searchQuery, filteredItems } = useSearch(mockItems)

    searchQuery.value = '   '

    expect(filteredItems.value).toEqual(mockItems)
  })

  it('filters items by field value', () => {
    const { setFilter, filteredItems } = useSearch(mockItems)

    setFilter('artist', 'Pink Floyd')

    expect(filteredItems.value).toHaveLength(1)
    expect(filteredItems.value[0].id).toBe('vinyl-1')
  })

  it('performs case-insensitive field filter matching', () => {
    const { setFilter, filteredItems } = useSearch(mockItems)

    setFilter('artist', 'the beatles')

    expect(filteredItems.value).toHaveLength(1)
    expect(filteredItems.value[0].id).toBe('vinyl-2')
  })

  it('filters by multiple fields', () => {
    const { setFilter, filteredItems } = useSearch(mockItems)

    setFilter('artist', 'Pink Floyd')
    setFilter('year', 1973)

    expect(filteredItems.value).toHaveLength(1)
    expect(filteredItems.value[0].id).toBe('vinyl-1')
  })

  it('returns empty array when no items match all field filters', () => {
    const { setFilter, filteredItems } = useSearch(mockItems)

    setFilter('artist', 'Pink Floyd')
    setFilter('year', 1969)

    expect(filteredItems.value).toHaveLength(0)
  })

  it('combines text search and field filters', () => {
    const { searchQuery, setFilter, filteredItems } = useSearch(mockItems)

    searchQuery.value = 'moon'
    setFilter('year', 1973)

    expect(filteredItems.value).toHaveLength(1)
    expect(filteredItems.value[0].id).toBe('vinyl-1')
  })

  it('clears a specific filter', () => {
    const { setFilter, clearFilter, filteredItems } = useSearch(mockItems)

    setFilter('artist', 'Pink Floyd')
    setFilter('year', 1973)
    expect(filteredItems.value).toHaveLength(1)

    clearFilter('year')

    expect(filteredItems.value).toHaveLength(1)
    expect(filteredItems.value[0].id).toBe('vinyl-1')
  })

  it('clears all filters and search query', () => {
    const { searchQuery, setFilter, clearAllFilters, filteredItems } = useSearch(mockItems)

    searchQuery.value = 'beatles'
    setFilter('year', 1969)
    expect(filteredItems.value).toHaveLength(1)

    clearAllFilters()

    expect(searchQuery.value).toBe('')
    expect(filteredItems.value).toEqual(mockItems)
  })

  it('handles numeric field values correctly', () => {
    const { setFilter, filteredItems } = useSearch(mockItems)

    setFilter('year', 1997)

    expect(filteredItems.value).toHaveLength(1)
    expect(filteredItems.value[0].id).toBe('vinyl-3')
  })

  it('excludes items with null field values from field filters', () => {
    const { setFilter, filteredItems } = useSearch(mockItems)

    setFilter('notes', 'null')

    expect(filteredItems.value).toHaveLength(0)
  })
})
