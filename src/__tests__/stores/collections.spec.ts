import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCollectionsStore } from '@/stores/collections'
import type { Collection } from '@/types/collection'

// Use vi.hoisted to create mock API that's available during module initialization
const mockApi = vi.hoisted(() => ({
  getCollections: vi.fn(),
  getCollection: vi.fn(),
  getItems: vi.fn(),
  getItem: vi.fn(),
  createItem: vi.fn(),
  updateItem: vi.fn(),
  deleteItem: vi.fn(),
  searchItems: vi.fn(),
}))

// Mock the API client module to return our mock instance
vi.mock('@/api/client', () => ({
  createApiClient: () => mockApi,
}))

describe('collections store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  const mockCollections: Collection[] = [
    {
      id: 'vinyl',
      name: 'Vinyl Records',
      owner: 'Katrin',
      fields: [
        { key: 'artist', label: 'Artist', type: 'text', required: false },
        { key: 'title', label: 'Title', type: 'text', required: true },
      ],
    },
    {
      id: 'bike-parts',
      name: 'Bike Parts',
      owner: 'Mart',
      fields: [
        {
          key: 'partType',
          label: 'Part Type',
          type: 'select',
          required: true,
          options: ['Frame', 'Brakes', 'Tires'],
        },
      ],
    },
  ]

  it('fetches collections successfully', async () => {
    const store = useCollectionsStore()
    vi.mocked(mockApi.getCollections).mockResolvedValue(mockCollections)

    await store.fetchCollections()

    expect(mockApi.getCollections).toHaveBeenCalled()
    expect(store.collections).toEqual(mockCollections)
    expect(store.loading).toBe(false)
    expect(store.error).toBe(null)
  })

  it('sets loading state during fetch', async () => {
    const store = useCollectionsStore()
    vi.mocked(mockApi.getCollections).mockImplementation(
      () =>
        new Promise((resolve) => {
          expect(store.loading).toBe(true)
          setTimeout(() => resolve(mockCollections), 10)
        }),
    )

    await store.fetchCollections()
    expect(store.loading).toBe(false)
  })

  it('handles fetch error', async () => {
    const store = useCollectionsStore()
    vi.mocked(mockApi.getCollections).mockRejectedValue(new Error('Network error'))

    await expect(store.fetchCollections()).rejects.toThrow('Network error')
    expect(store.error).toBe('Network error')
    expect(store.loading).toBe(false)
  })

  it('sets active collection', () => {
    const store = useCollectionsStore()
    store.collections = [...mockCollections]

    store.setActiveCollection('vinyl')

    expect(store.activeCollectionId).toBe('vinyl')
  })

  it('clears active collection when set to null', () => {
    const store = useCollectionsStore()
    store.collections = [...mockCollections]
    store.activeCollectionId = 'vinyl'

    store.setActiveCollection(null)

    expect(store.activeCollectionId).toBe(null)
  })

  it('returns active collection via getter', () => {
    const store = useCollectionsStore()
    store.collections = [...mockCollections]
    store.activeCollectionId = 'vinyl'

    expect(store.activeCollection).toEqual(mockCollections[0])
  })

  it('returns null when no active collection set', () => {
    const store = useCollectionsStore()
    store.collections = [...mockCollections]

    expect(store.activeCollection).toBe(null)
  })

  it('returns null when active collection not found', () => {
    const store = useCollectionsStore()
    store.collections = [...mockCollections]
    store.activeCollectionId = 'nonexistent'

    expect(store.activeCollection).toBe(null)
  })

  it('finds collection by id via getter', () => {
    const store = useCollectionsStore()
    store.collections = [...mockCollections]

    const result = store.collectionById('bike-parts')

    expect(result).toEqual(mockCollections[1])
  })

  it('returns undefined for nonexistent collection id', () => {
    const store = useCollectionsStore()
    store.collections = [...mockCollections]

    const result = store.collectionById('nonexistent')

    expect(result).toBeUndefined()
  })
})
