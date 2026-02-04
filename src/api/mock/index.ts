import type { ApiClient } from '../client'
import type {
  Collection,
  CollectionItem,
  CreateItemDto,
  UpdateItemDto,
  SearchQuery,
  User,
  CreateUserDto,
  CreateCollectionDto,
} from '@/types/collection'
import { collections as seedCollections, items as seedItems, users as seedUsers } from './data'
import { delay } from './delay'

// Default fields for new collections
const defaultFields = [
  { key: 'name', label: 'Name', type: 'text' as const, required: true },
  { key: 'description', label: 'Description', type: 'textarea' as const, required: false },
  { key: 'notes', label: 'Notes', type: 'textarea' as const, required: false },
]

export function createMockClient(): ApiClient {
  // In-memory storage
  const users = [...seedUsers]
  const collections = [...seedCollections]
  const items = [...seedItems]
  let nextId = items.length + 1
  let nextUserId = users.length + 1
  let nextCollectionId = collections.length + 1

  return {
    async getUsers(): Promise<User[]> {
      await delay()
      return [...users]
    },

    async createUser(data: CreateUserDto): Promise<User> {
      await delay()
      const newUser: User = {
        id: `user-${nextUserId++}`,
        name: data.name,
      }
      users.push(newUser)
      return { ...newUser }
    },

    async deleteUser(id: string): Promise<void> {
      await delay()
      const index = users.findIndex((u) => u.id === id)
      if (index === -1) {
        throw new Error(`User not found: ${id}`)
      }
      users.splice(index, 1)
    },

    async getCollections(): Promise<Collection[]> {
      await delay()
      return collections.map((c) => ({ ...c }))
    },

    async getCollection(id: string): Promise<Collection> {
      await delay()
      const collection = collections.find((c) => c.id === id)
      if (!collection) {
        throw new Error(`Collection not found: ${id}`)
      }
      return { ...collection }
    },

    async createCollection(data: CreateCollectionDto): Promise<Collection> {
      await delay()
      const newCollection: Collection = {
        id: `collection-${nextCollectionId++}`,
        name: data.name,
        owner: data.owner,
        fields: [...defaultFields],
      }
      collections.push(newCollection)
      return { ...newCollection }
    },

    async deleteCollection(id: string): Promise<void> {
      await delay()
      const index = collections.findIndex((c) => c.id === id)
      if (index === -1) {
        throw new Error(`Collection not found: ${id}`)
      }
      collections.splice(index, 1)
      // Also delete all items in the collection
      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i]
        if (item && item.collectionId === id) {
          items.splice(i, 1)
        }
      }
    },

    async getItems(collectionId: string): Promise<CollectionItem[]> {
      await delay()
      return items.filter((item) => item.collectionId === collectionId).map((item) => ({ ...item }))
    },

    async getItem(collectionId: string, itemId: string): Promise<CollectionItem> {
      await delay()
      const item = items.find((i) => i.id === itemId && i.collectionId === collectionId)
      if (!item) {
        throw new Error(`Item not found: ${itemId}`)
      }
      return { ...item }
    },

    async createItem(collectionId: string, data: CreateItemDto): Promise<CollectionItem> {
      await delay()
      const now = new Date().toISOString()
      const newItem: CollectionItem = {
        id: `${collectionId}-${nextId++}`,
        collectionId,
        values: { ...data.values },
        createdAt: now,
        updatedAt: now,
      }
      items.push(newItem)
      return { ...newItem }
    },

    async updateItem(
      collectionId: string,
      itemId: string,
      data: UpdateItemDto,
    ): Promise<CollectionItem> {
      await delay()
      const existing = items.find((i) => i.id === itemId && i.collectionId === collectionId)
      if (!existing) {
        throw new Error(`Item not found: ${itemId}`)
      }
      const updated: CollectionItem = {
        id: existing.id,
        collectionId: existing.collectionId,
        createdAt: existing.createdAt,
        values: { ...existing.values, ...data.values },
        updatedAt: new Date().toISOString(),
      }
      const index = items.indexOf(existing)
      items[index] = updated
      return { ...updated }
    },

    async deleteItem(collectionId: string, itemId: string): Promise<void> {
      await delay()
      const index = items.findIndex((i) => i.id === itemId && i.collectionId === collectionId)
      if (index === -1) {
        throw new Error(`Item not found: ${itemId}`)
      }
      items.splice(index, 1)
    },

    async searchItems(collectionId: string, query: SearchQuery): Promise<CollectionItem[]> {
      await delay()

      let results = items.filter((item) => item.collectionId === collectionId)

      // Text search
      if (query.text && query.text.trim()) {
        const searchTerm = query.text.toLowerCase()
        results = results.filter((item) => {
          return Object.values(item.values).some((value) => {
            if (value == null) return false
            return String(value).toLowerCase().includes(searchTerm)
          })
        })
      }

      // Field filters
      if (query.filters) {
        results = results.filter((item) => {
          return Object.entries(query.filters!).every(([key, filterValue]) => {
            const itemValue = item.values[key]
            if (itemValue == null) return false
            return String(itemValue).toLowerCase() === String(filterValue).toLowerCase()
          })
        })
      }

      return results.map((item) => ({ ...item }))
    },
  }
}
