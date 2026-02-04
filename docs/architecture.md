# Architecture: Collection Inventory SPA

## Overview

A Vue 3 SPA for managing personal collections with flexible schemas. Two demo collections: Katrin's vinyl records and Mart's bike parts. Focus: clean architecture, easy backend swap, testable code.

---

## Core Structure

```
src/
  api/
    client.ts           # API client interface + factory
    mock/
      index.ts          # Mock implementation of API client
      data.ts           # Seed data (Katrin's records, Mart's parts)
      delay.ts          # Simulate network latency

  stores/
    collections.ts      # Pinia store for collection metadata
    items.ts            # Pinia store for collection items

  composables/
    useSearch.ts        # Search/filter logic
    useCollection.ts    # Collection operations wrapper

  components/
    collections/
      CollectionSelector.vue   # Switch between collections
      CollectionHeader.vue     # Collection name + stats
    items/
      ItemList.vue             # List view of items
      ItemCard.vue             # Single item display
      ItemForm.vue             # Add/edit form (dynamic fields)
      ItemDeleteConfirm.vue    # Delete confirmation modal
    search/
      SearchBar.vue            # Text search input
      FilterPanel.vue          # Field-specific filters
    common/
      AppHeader.vue            # Top nav
      EmptyState.vue           # No items message
      LoadingSpinner.vue       # Loading indicator

  views/
    HomeView.vue        # Landing / collection selection
    CollectionView.vue  # Main collection view (list + search)
    ItemDetailView.vue  # Single item detail/edit view

  types/
    collection.ts       # Collection and item type definitions
    api.ts              # API response/request types

  router/
    index.ts            # Vue Router config

  App.vue
  main.ts
```

---

## Key Interfaces

### API Client Contract

```typescript
// src/api/client.ts

interface ApiClient {
  // Collections
  getCollections(): Promise<Collection[]>
  getCollection(id: string): Promise<Collection>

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
function createApiClient(): ApiClient {
  // Return mock client now, real client later
  return createMockClient()
}
```

### Component Props/Emits

```typescript
// ItemForm.vue
interface Props {
  collection: Collection          // Determines which fields to show
  item?: CollectionItem           // If editing, pre-fill values
  loading?: boolean
}
interface Emits {
  (e: 'submit', data: CreateItemDto | UpdateItemDto): void
  (e: 'cancel'): void
}

// ItemList.vue
interface Props {
  items: CollectionItem[]
  loading?: boolean
}
interface Emits {
  (e: 'select', item: CollectionItem): void
  (e: 'delete', item: CollectionItem): void
}

// SearchBar.vue
interface Props {
  modelValue: string
  placeholder?: string
}
interface Emits {
  (e: 'update:modelValue', value: string): void
}
```

---

## Data Models

```typescript
// src/types/collection.ts

// Field definition for dynamic forms
interface FieldDefinition {
  key: string
  label: string
  type: 'text' | 'number' | 'textarea' | 'select'
  required: boolean
  options?: string[]       // For select type
  placeholder?: string
}

// Collection metadata (defines schema)
interface Collection {
  id: string
  name: string
  owner: string
  icon?: string
  fields: FieldDefinition[]
}

// Generic item - values keyed by field key
interface CollectionItem {
  id: string
  collectionId: string
  values: Record<string, string | number | null>
  createdAt: string
  updatedAt: string
}

// DTOs
type CreateItemDto = {
  values: Record<string, string | number | null>
}

type UpdateItemDto = Partial<CreateItemDto>

interface SearchQuery {
  text?: string                              // Full-text search
  filters?: Record<string, string | number>  // Field-specific filters
}
```

### Predefined Collections

```typescript
// Katrin's Vinyl Records
const vinylCollection: Collection = {
  id: 'vinyl',
  name: 'Vinyl Records',
  owner: 'Katrin',
  fields: [
    { key: 'artist', label: 'Artist', type: 'text', required: false },
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'year', label: 'Year', type: 'number', required: false },
    { key: 'source', label: 'Source', type: 'text', required: false, placeholder: 'Where acquired' },
    { key: 'notes', label: 'Notes', type: 'textarea', required: false }
  ]
}

// Mart's Bike Parts
const bikePartsCollection: Collection = {
  id: 'bike-parts',
  name: 'Bike Parts',
  owner: 'Mart',
  fields: [
    { key: 'partType', label: 'Part Type', type: 'select', required: true,
      options: ['Frame', 'Brakes', 'Tires', 'Pump', 'Pedals', 'Handlebars', 'Seat', 'Chain', 'Other'] },
    { key: 'brand', label: 'Brand', type: 'text', required: false },
    { key: 'location', label: 'Storage Location', type: 'text', required: false },
    { key: 'condition', label: 'Condition', type: 'select', required: false,
      options: ['New', 'Good', 'Fair', 'Needs Repair', 'Parts Only'] },
    { key: 'notes', label: 'Notes', type: 'textarea', required: false }
  ]
}
```

---

## State Management (Pinia)

```typescript
// src/stores/collections.ts
interface CollectionsState {
  collections: Collection[]
  activeCollectionId: string | null
  loading: boolean
  error: string | null
}

// Actions: fetchCollections, setActiveCollection

// Getters: activeCollection, collectionById


// src/stores/items.ts
interface ItemsState {
  items: CollectionItem[]
  searchQuery: string
  filters: Record<string, string | number>
  loading: boolean
  error: string | null
}

// Actions: fetchItems, createItem, updateItem, deleteItem, setSearchQuery, setFilter, clearFilters

// Getters: filteredItems (applies search + filters client-side)
```

**Design note:** Search/filter is client-side for the mock. The API supports server-side search for when a real backend is added.

---

## Decisions

| Decision | Rationale | Tradeoff |
|----------|-----------|----------|
| Client-side filtering | Simpler for mock, all data in memory anyway | Won't scale to large datasets; real backend should do server-side |
| Generic `values: Record<string, any>` for items | Supports arbitrary schemas without code changes | Less type safety on item values |
| Single `ItemForm` with dynamic fields | One component handles all collection types | Slightly more complex form logic |
| No nested routes for items | Simpler routing, modal-based edit | Less bookmarkable URLs for individual items |
| Mock delay of 200-500ms | Makes loading states visible during testing | Slightly slower dev experience |
| Vitest + Vue Test Utils | Standard Vue testing stack, fast | None for this scope |
| No authentication | Explicitly out of scope per requirements | - |

---

## Test Strategy

### Framework
- **Unit/Component tests:** Vitest + Vue Test Utils
- **Location:** `src/__tests__/` mirroring source structure

### What to Test

**Priority 1 - Core flows (must have):**
1. `items.ts` store - CRUD operations, filtering logic
2. `ItemForm.vue` - dynamic field rendering, validation, submit
3. `useSearch.ts` - search matching logic

**Priority 2 - Integration (should have):**
4. `CollectionView.vue` - list renders, search works, delete flow
5. API client mock - returns expected data shapes

**Priority 3 - Nice to have:**
6. `ItemList.vue` - renders items, emits events
7. Router guards - redirects work

### Test File Structure
```
src/__tests__/
  stores/
    items.spec.ts
    collections.spec.ts
  components/
    ItemForm.spec.ts
    ItemList.spec.ts
    SearchBar.spec.ts
  composables/
    useSearch.spec.ts
  api/
    mock.spec.ts
```

### Example Test Cases

```typescript
// items.spec.ts
describe('items store', () => {
  it('fetches items for a collection')
  it('creates item with valid data')
  it('updates existing item')
  it('deletes item by id')
  it('filters items by search query')
  it('filters items by field value')
  it('clears all filters')
})

// ItemForm.spec.ts
describe('ItemForm', () => {
  it('renders fields based on collection schema')
  it('marks required fields')
  it('pre-fills values when editing')
  it('validates required fields before submit')
  it('emits submit with form data')
  it('emits cancel when cancelled')
})
```

---

## Assumptions

- **No persistence needed** - refreshing the page resets to mock data (acceptable for test assignment)
- **Two collections are sufficient** - no need to create custom collections at runtime
- **Small dataset** - under 100 items per collection, client-side search is fine
- **Modern browser** - no IE11 or legacy support needed
- **English only** - no i18n requirements

---

## Out of Scope

- User authentication / authorization
- Real backend / database
- Image uploads for items
- Export/import functionality
- Drag-and-drop reordering
- Offline support / PWA
- Mobile-native features
- Custom collection creation at runtime
- Pagination (dataset is small)

---

## Parallelization Flag

**CAN be parallelized** at file level with the following constraints:

| Parallel Track A | Parallel Track B | Parallel Track C |
|------------------|------------------|------------------|
| `types/` | `api/mock/` | - |
| `stores/` | `composables/` | - |
| Wait for types | Wait for API + stores | Components (depends on types + stores) |
| - | - | Views (depends on components) |

**Recommended approach:** Sequential single implementer. The codebase is small enough that parallelization adds coordination overhead without meaningful time savings. Types and API are prerequisites for everything else, and the whole implementation is likely 4-6 hours of work.

---

## Routes

```typescript
const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/collection/:id', name: 'collection', component: CollectionView },
  { path: '/collection/:id/item/:itemId', name: 'item-detail', component: ItemDetailView }
]
```

---

## Styling Note

Use whatever is fastest: plain CSS, or include Tailwind if the implementer prefers. No specific styling framework required. The focus is functionality and architecture, not visual design.
