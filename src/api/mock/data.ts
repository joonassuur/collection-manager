import type { Collection, CollectionItem, User } from '@/types/collection'

export const users: User[] = [
  { id: 'katrin', name: 'Katrin' },
  { id: 'mart', name: 'Mart' },
]

export const collections: Collection[] = [
  {
    id: 'vinyl',
    name: 'Vinyl Records',
    owner: 'Katrin',
    fields: [
      { key: 'artist', label: 'Artist', type: 'text', required: false },
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'year', label: 'Year', type: 'number', required: false },
      {
        key: 'source',
        label: 'Source',
        type: 'text',
        required: false,
        placeholder: 'Where acquired',
      },
      { key: 'notes', label: 'Notes', type: 'textarea', required: false },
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
        options: [
          'Frame',
          'Brakes',
          'Tires',
          'Pump',
          'Pedals',
          'Handlebars',
          'Seat',
          'Chain',
          'Other',
        ],
      },
      { key: 'brand', label: 'Brand', type: 'text', required: false },
      { key: 'location', label: 'Storage Location', type: 'text', required: false },
      {
        key: 'condition',
        label: 'Condition',
        type: 'select',
        required: false,
        options: ['New', 'Good', 'Fair', 'Needs Repair', 'Parts Only'],
      },
      { key: 'notes', label: 'Notes', type: 'textarea', required: false },
    ],
  },
]

export const items: CollectionItem[] = [
  // Katrin's Vinyl Records
  {
    id: 'vinyl-1',
    collectionId: 'vinyl',
    values: {
      artist: 'Pink Floyd',
      title: 'The Dark Side of the Moon',
      year: 1973,
      source: 'Record store in Tallinn',
      notes: 'Original pressing, excellent condition',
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
      source: 'Gift from friend',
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
  {
    id: 'vinyl-4',
    collectionId: 'vinyl',
    values: {
      artist: 'Fleetwood Mac',
      title: 'Rumours',
      year: 1977,
      source: 'Estate sale',
      notes: 'Some surface scratches but plays well',
    },
    createdAt: '2024-02-01T16:45:00Z',
    updatedAt: '2024-02-01T16:45:00Z',
  },

  // Mart's Bike Parts
  {
    id: 'bike-1',
    collectionId: 'bike-parts',
    values: {
      partType: 'Frame',
      brand: 'Trek',
      location: 'Garage wall rack',
      condition: 'Good',
      notes: 'Steel frame from old mountain bike',
    },
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-10T08:00:00Z',
  },
  {
    id: 'bike-2',
    collectionId: 'bike-parts',
    values: {
      partType: 'Brakes',
      brand: 'Shimano',
      location: 'Tool cabinet, drawer 3',
      condition: 'New',
      notes: 'Disc brakes, still in packaging',
    },
    createdAt: '2024-01-12T12:30:00Z',
    updatedAt: '2024-01-12T12:30:00Z',
  },
  {
    id: 'bike-3',
    collectionId: 'bike-parts',
    values: {
      partType: 'Tires',
      brand: 'Continental',
      location: 'Shelf above workbench',
      condition: 'Fair',
      notes: 'Used but still have some tread',
    },
    createdAt: '2024-01-18T15:10:00Z',
    updatedAt: '2024-01-18T15:10:00Z',
  },
  {
    id: 'bike-4',
    collectionId: 'bike-parts',
    values: {
      partType: 'Pump',
      brand: 'Topeak',
      location: 'Hanging on pegboard',
      condition: 'Good',
      notes: null,
    },
    createdAt: '2024-01-25T11:20:00Z',
    updatedAt: '2024-01-25T11:20:00Z',
  },
  {
    id: 'bike-5',
    collectionId: 'bike-parts',
    values: {
      partType: 'Chain',
      brand: 'KMC',
      location: 'Small parts bin',
      condition: 'Needs Repair',
      notes: 'Rusty, needs cleaning or replacement',
    },
    createdAt: '2024-02-02T09:45:00Z',
    updatedAt: '2024-02-02T09:45:00Z',
  },
]
