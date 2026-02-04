import { describe, it, expect, beforeEach } from 'vitest'
import { createMockClient } from '@/api/mock'
import type { ApiClient } from '@/api/client'
import type { CreateItemDto, UpdateItemDto } from '@/types/collection'

describe('API client mock', () => {
  let client: ApiClient

  beforeEach(() => {
    client = createMockClient()
  })

  describe('getCollections', () => {
    it('returns array of collections', async () => {
      const collections = await client.getCollections()

      expect(Array.isArray(collections)).toBe(true)
      expect(collections.length).toBeGreaterThan(0)
      expect(collections[0]).toHaveProperty('id')
      expect(collections[0]).toHaveProperty('name')
      expect(collections[0]).toHaveProperty('owner')
      expect(collections[0]).toHaveProperty('fields')
    })

    it('returns collections with valid field definitions', async () => {
      const collections = await client.getCollections()
      const vinylCollection = collections.find((c) => c.id === 'vinyl')

      expect(vinylCollection).toBeDefined()
      expect(Array.isArray(vinylCollection!.fields)).toBe(true)

      const titleField = vinylCollection!.fields.find((f) => f.key === 'title')
      expect(titleField).toBeDefined()
      expect(titleField!.type).toBe('text')
      expect(titleField!.required).toBe(true)
    })
  })

  describe('getCollection', () => {
    it('returns collection by id', async () => {
      const collection = await client.getCollection('vinyl')

      expect(collection).toBeDefined()
      expect(collection.id).toBe('vinyl')
      expect(collection.name).toBe('Vinyl Records')
    })

    it('throws error for nonexistent collection', async () => {
      await expect(client.getCollection('nonexistent')).rejects.toThrow(
        'Collection not found: nonexistent',
      )
    })
  })

  describe('getItems', () => {
    it('returns items for a collection', async () => {
      const items = await client.getItems('vinyl')

      expect(Array.isArray(items)).toBe(true)
      expect(items.length).toBeGreaterThan(0)
      expect(items[0]).toHaveProperty('id')
      expect(items[0]).toHaveProperty('collectionId')
      expect(items[0]).toHaveProperty('values')
      expect(items[0]).toHaveProperty('createdAt')
      expect(items[0]).toHaveProperty('updatedAt')
    })

    it('returns only items for the specified collection', async () => {
      const vinylItems = await client.getItems('vinyl')
      const bikeItems = await client.getItems('bike-parts')

      expect(vinylItems.every((item) => item.collectionId === 'vinyl')).toBe(true)
      expect(bikeItems.every((item) => item.collectionId === 'bike-parts')).toBe(true)
    })

    it('returns empty array for collection with no items', async () => {
      // First clear all items, then check
      const allVinylItems = await client.getItems('vinyl')
      for (const item of allVinylItems) {
        await client.deleteItem('vinyl', item.id)
      }

      const items = await client.getItems('vinyl')
      expect(items).toEqual([])
    })
  })

  describe('getItem', () => {
    it('returns specific item by id', async () => {
      const items = await client.getItems('vinyl')
      const firstItemId = items[0].id

      const item = await client.getItem('vinyl', firstItemId)

      expect(item).toBeDefined()
      expect(item.id).toBe(firstItemId)
      expect(item.collectionId).toBe('vinyl')
    })

    it('throws error for nonexistent item', async () => {
      await expect(client.getItem('vinyl', 'nonexistent')).rejects.toThrow(
        'Item not found: nonexistent',
      )
    })
  })

  describe('createItem', () => {
    it('creates new item with provided data', async () => {
      const createDto: CreateItemDto = {
        values: {
          artist: 'Test Artist',
          title: 'Test Title',
          year: 2024,
        },
      }

      const newItem = await client.createItem('vinyl', createDto)

      expect(newItem).toBeDefined()
      expect(newItem.id).toBeDefined()
      expect(newItem.collectionId).toBe('vinyl')
      expect(newItem.values).toEqual(createDto.values)
      expect(newItem.createdAt).toBeDefined()
      expect(newItem.updatedAt).toBeDefined()
    })

    it('generates unique id for each created item', async () => {
      const createDto: CreateItemDto = {
        values: { title: 'Test' },
      }

      const item1 = await client.createItem('vinyl', createDto)
      const item2 = await client.createItem('vinyl', createDto)

      expect(item1.id).not.toBe(item2.id)
    })

    it('item appears in getItems after creation', async () => {
      const beforeCount = (await client.getItems('vinyl')).length

      const createDto: CreateItemDto = {
        values: { title: 'New Item' },
      }
      const newItem = await client.createItem('vinyl', createDto)

      const afterItems = await client.getItems('vinyl')
      expect(afterItems.length).toBe(beforeCount + 1)
      expect(afterItems.find((item) => item.id === newItem.id)).toBeDefined()
    })
  })

  describe('updateItem', () => {
    it('updates existing item with new data', async () => {
      const items = await client.getItems('vinyl')
      const itemToUpdate = items[0]

      const updateDto: UpdateItemDto = {
        values: { notes: 'Updated notes' },
      }

      const updatedItem = await client.updateItem('vinyl', itemToUpdate.id, updateDto)

      expect(updatedItem.id).toBe(itemToUpdate.id)
      expect(updatedItem.values.notes).toBe('Updated notes')
      expect(updatedItem.updatedAt).not.toBe(itemToUpdate.updatedAt)
    })

    it('merges update data with existing values', async () => {
      const createDto: CreateItemDto = {
        values: {
          artist: 'Original Artist',
          title: 'Original Title',
          year: 2020,
        },
      }
      const createdItem = await client.createItem('vinyl', createDto)

      const updateDto: UpdateItemDto = {
        values: { year: 2024 },
      }
      const updatedItem = await client.updateItem('vinyl', createdItem.id, updateDto)

      expect(updatedItem.values.artist).toBe('Original Artist')
      expect(updatedItem.values.title).toBe('Original Title')
      expect(updatedItem.values.year).toBe(2024)
    })

    it('throws error for nonexistent item', async () => {
      const updateDto: UpdateItemDto = {
        values: { title: 'Updated' },
      }

      await expect(client.updateItem('vinyl', 'nonexistent', updateDto)).rejects.toThrow(
        'Item not found: nonexistent',
      )
    })
  })

  describe('deleteItem', () => {
    it('removes item from collection', async () => {
      const createDto: CreateItemDto = {
        values: { title: 'To Be Deleted' },
      }
      const createdItem = await client.createItem('vinyl', createDto)

      await client.deleteItem('vinyl', createdItem.id)

      await expect(client.getItem('vinyl', createdItem.id)).rejects.toThrow('Item not found')
    })

    it('throws error for nonexistent item', async () => {
      await expect(client.deleteItem('vinyl', 'nonexistent')).rejects.toThrow(
        'Item not found: nonexistent',
      )
    })

    it('decreases item count after deletion', async () => {
      const beforeCount = (await client.getItems('vinyl')).length

      const createDto: CreateItemDto = {
        values: { title: 'Temporary Item' },
      }
      const item = await client.createItem('vinyl', createDto)
      expect((await client.getItems('vinyl')).length).toBe(beforeCount + 1)

      await client.deleteItem('vinyl', item.id)
      expect((await client.getItems('vinyl')).length).toBe(beforeCount)
    })
  })

  describe('searchItems', () => {
    it('returns all items when no query provided', async () => {
      const results = await client.searchItems('vinyl', {})
      const allItems = await client.getItems('vinyl')

      expect(results.length).toBe(allItems.length)
    })

    it('filters items by text query', async () => {
      const results = await client.searchItems('vinyl', {
        text: 'Pink Floyd',
      })

      expect(results.length).toBeGreaterThan(0)
      expect(
        results.some((item) =>
          Object.values(item.values).some(
            (v) => v && String(v).toLowerCase().includes('pink floyd'),
          ),
        ),
      ).toBe(true)
    })

    it('performs case-insensitive text search', async () => {
      const results = await client.searchItems('vinyl', {
        text: 'BEATLES',
      })

      expect(results.length).toBeGreaterThan(0)
    })

    it('filters items by field filters', async () => {
      // First create an item we can reliably search for
      const createDto: CreateItemDto = {
        values: {
          artist: 'Test Artist',
          title: 'Test Title',
          year: 2024,
        },
      }
      await client.createItem('vinyl', createDto)

      const results = await client.searchItems('vinyl', {
        filters: { artist: 'Test Artist' },
      })

      expect(results.every((item) => item.values.artist === 'Test Artist')).toBe(true)
    })

    it('combines text search and field filters', async () => {
      const createDto: CreateItemDto = {
        values: {
          artist: 'Unique Artist',
          title: 'Searchable Title',
          year: 2025,
        },
      }
      await client.createItem('vinyl', createDto)

      const results = await client.searchItems('vinyl', {
        text: 'searchable',
        filters: { artist: 'Unique Artist' },
      })

      expect(results.length).toBeGreaterThan(0)
      expect(results.every((item) => item.values.artist === 'Unique Artist')).toBe(true)
    })

    it('returns empty array when no matches found', async () => {
      const results = await client.searchItems('vinyl', {
        text: 'nonexistent search term xyz123',
      })

      expect(results).toEqual([])
    })
  })
})
