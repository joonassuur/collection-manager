import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useItemsStore } from '@/stores/items'
import type { CollectionItem, CreateItemDto, UpdateItemDto } from '@/types/collection'

// Use vi.hoisted to create mock API that's available during module initialization
const mockApi = vi.hoisted(() => ({
  getItems: vi.fn(),
  getItem: vi.fn(),
  createItem: vi.fn(),
  updateItem: vi.fn(),
  deleteItem: vi.fn(),
  getCollections: vi.fn(),
  getCollection: vi.fn(),
  searchItems: vi.fn(),
}))

// Mock the API client module to return our mock instance
vi.mock('@/api/client', () => ({
  createApiClient: () => mockApi,
}))

describe('items store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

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
  ]

  it('fetches items for a collection', async () => {
    const store = useItemsStore()
    vi.mocked(mockApi.getItems).mockResolvedValue(mockItems)

    await store.fetchItems('vinyl')

    expect(mockApi.getItems).toHaveBeenCalledWith('vinyl')
    expect(store.items).toEqual(mockItems)
    expect(store.loading).toBe(false)
    expect(store.error).toBe(null)
  })

  it('sets loading state during fetch', async () => {
    const store = useItemsStore()
    vi.mocked(mockApi.getItems).mockImplementation(
      () =>
        new Promise((resolve) => {
          expect(store.loading).toBe(true)
          setTimeout(() => resolve(mockItems), 10)
        }),
    )

    await store.fetchItems('vinyl')
    expect(store.loading).toBe(false)
  })

  it('handles fetch error', async () => {
    const store = useItemsStore()
    vi.mocked(mockApi.getItems).mockRejectedValue(new Error('Network error'))

    await expect(store.fetchItems('vinyl')).rejects.toThrow('Network error')
    expect(store.error).toBe('Network error')
    expect(store.loading).toBe(false)
  })

  it('creates item with valid data', async () => {
    const store = useItemsStore()
    const createDto: CreateItemDto = {
      values: { artist: 'Radiohead', title: 'OK Computer', year: 1997 },
    }
    const newItem: CollectionItem = {
      id: 'vinyl-3',
      collectionId: 'vinyl',
      values: createDto.values,
      createdAt: '2024-02-01T10:00:00Z',
      updatedAt: '2024-02-01T10:00:00Z',
    }

    vi.mocked(mockApi.createItem).mockResolvedValue(newItem)

    const result = await store.createItem('vinyl', createDto)

    expect(mockApi.createItem).toHaveBeenCalledWith('vinyl', createDto)
    expect(result).toEqual(newItem)
    expect(store.items).toContainEqual(newItem)
  })

  it('updates existing item', async () => {
    const store = useItemsStore()
    store.items = [...mockItems]

    const updateDto: UpdateItemDto = {
      values: { notes: 'Updated notes' },
    }
    const updatedItem: CollectionItem = {
      ...mockItems[0],
      values: { ...mockItems[0].values, notes: 'Updated notes' },
      updatedAt: '2024-02-01T12:00:00Z',
    }

    vi.mocked(mockApi.updateItem).mockResolvedValue(updatedItem)

    const result = await store.updateItem('vinyl', 'vinyl-1', updateDto)

    expect(mockApi.updateItem).toHaveBeenCalledWith('vinyl', 'vinyl-1', updateDto)
    expect(result).toEqual(updatedItem)
    expect(store.items[0]).toEqual(updatedItem)
  })

  it('deletes item by id', async () => {
    const store = useItemsStore()
    store.items = [...mockItems]

    vi.mocked(mockApi.deleteItem).mockResolvedValue(undefined)

    await store.deleteItem('vinyl', 'vinyl-1')

    expect(mockApi.deleteItem).toHaveBeenCalledWith('vinyl', 'vinyl-1')
    expect(store.items).toHaveLength(1)
    expect(store.items.find((i) => i.id === 'vinyl-1')).toBeUndefined()
  })

  it('filters items by search query', () => {
    const store = useItemsStore()
    store.items = [...mockItems]

    store.setSearchQuery('beatles')

    expect(store.filteredItems).toHaveLength(1)
    expect(store.filteredItems[0].id).toBe('vinyl-2')
  })

  it('filters items case-insensitively', () => {
    const store = useItemsStore()
    store.items = [...mockItems]

    store.setSearchQuery('PINK FLOYD')

    expect(store.filteredItems).toHaveLength(1)
    expect(store.filteredItems[0].id).toBe('vinyl-1')
  })

  it('filters items by field value', () => {
    const store = useItemsStore()
    store.items = [...mockItems]

    store.setFilter('artist', 'Pink Floyd')

    expect(store.filteredItems).toHaveLength(1)
    expect(store.filteredItems[0].id).toBe('vinyl-1')
  })

  it('filters items by multiple fields', () => {
    const store = useItemsStore()
    store.items = [...mockItems]

    store.setFilter('artist', 'Pink Floyd')
    store.setFilter('year', 1973)

    expect(store.filteredItems).toHaveLength(1)
    expect(store.filteredItems[0].id).toBe('vinyl-1')
  })

  it('combines search query and field filters', () => {
    const store = useItemsStore()
    store.items = [...mockItems]

    store.setSearchQuery('record')
    store.setFilter('artist', 'Pink Floyd')

    expect(store.filteredItems).toHaveLength(1)
    expect(store.filteredItems[0].id).toBe('vinyl-1')
  })

  it('returns empty array when no items match filters', () => {
    const store = useItemsStore()
    store.items = [...mockItems]

    store.setFilter('artist', 'Nonexistent Artist')

    expect(store.filteredItems).toHaveLength(0)
  })

  it('ignores null values in search', () => {
    const store = useItemsStore()
    store.items = [...mockItems]

    store.setSearchQuery('null')

    expect(store.filteredItems).toHaveLength(0)
  })

  it('clears all filters', () => {
    const store = useItemsStore()
    store.items = [...mockItems]

    store.setSearchQuery('beatles')
    store.setFilter('year', 1969)

    expect(store.filteredItems).toHaveLength(1)

    store.clearFilters()

    expect(store.searchQuery).toBe('')
    expect(store.filters).toEqual({})
    expect(store.filteredItems).toHaveLength(2)
  })

  it('resets state completely', () => {
    const store = useItemsStore()
    store.items = [...mockItems]
    store.setSearchQuery('test')
    store.setFilter('year', 1969)
    store.error = 'Some error'

    store.resetState()

    expect(store.items).toEqual([])
    expect(store.searchQuery).toBe('')
    expect(store.filters).toEqual({})
    expect(store.loading).toBe(false)
    expect(store.error).toBe(null)
  })
})
