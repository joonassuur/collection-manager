// User
export interface User {
  id: string
  name: string
}

export type CreateUserDto = {
  name: string
}

// Field definition for dynamic forms
export interface FieldDefinition {
  key: string
  label: string
  type: 'text' | 'number' | 'textarea' | 'select'
  required: boolean
  options?: string[]
  placeholder?: string
}

// Collection metadata (defines schema)
export interface Collection {
  id: string
  name: string
  owner: string
  icon?: string
  fields: FieldDefinition[]
}

// Generic item - values keyed by field key
export interface CollectionItem {
  id: string
  collectionId: string
  values: Record<string, string | number | null>
  createdAt: string
  updatedAt: string
}

// DTOs
export type CreateItemDto = {
  values: Record<string, string | number | null>
}

export type UpdateItemDto = Partial<CreateItemDto>

export interface SearchQuery {
  text?: string
  filters?: Record<string, string | number>
}

export type CreateCollectionDto = {
  name: string
  owner: string
}
