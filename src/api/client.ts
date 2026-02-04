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
import { createMockClient } from './mock'

export interface ApiClient {
  // Users
  getUsers(): Promise<User[]>
  createUser(data: CreateUserDto): Promise<User>
  deleteUser(id: string): Promise<void>

  // Collections
  getCollections(): Promise<Collection[]>
  getCollection(id: string): Promise<Collection>
  createCollection(data: CreateCollectionDto): Promise<Collection>
  deleteCollection(id: string): Promise<void>

  // Items
  getItems(collectionId: string): Promise<CollectionItem[]>
  getItem(collectionId: string, itemId: string): Promise<CollectionItem>
  createItem(collectionId: string, data: CreateItemDto): Promise<CollectionItem>
  updateItem(collectionId: string, itemId: string, data: UpdateItemDto): Promise<CollectionItem>
  deleteItem(collectionId: string, itemId: string): Promise<void>

  // Search
  searchItems(collectionId: string, query: SearchQuery): Promise<CollectionItem[]>
}

// Factory function - swap implementation here
export function createApiClient(): ApiClient {
  return createMockClient()
}
