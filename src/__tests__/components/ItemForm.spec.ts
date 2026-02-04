import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ItemForm from '@/components/items/ItemForm.vue'
import type { Collection, CollectionItem } from '@/types/collection'

describe('ItemForm', () => {
  const vinylCollection: Collection = {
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
  }

  const bikeCollection: Collection = {
    id: 'bike-parts',
    name: 'Bike Parts',
    owner: 'Mart',
    fields: [
      {
        key: 'partType',
        label: 'Part Type',
        type: 'select',
        required: true,
        options: ['Frame', 'Brakes', 'Tires', 'Other'],
      },
      { key: 'brand', label: 'Brand', type: 'text', required: false },
      {
        key: 'condition',
        label: 'Condition',
        type: 'select',
        required: false,
        options: ['New', 'Good', 'Fair'],
      },
    ],
  }

  beforeEach(() => {
    // Reset alert mock before each test
    vi.stubGlobal('alert', vi.fn())
  })

  it('renders fields based on collection schema', () => {
    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    const labels = wrapper.findAll('label')
    expect(labels).toHaveLength(5)
    expect(labels[0].text()).toContain('Artist')
    expect(labels[1].text()).toContain('Title')
    expect(labels[2].text()).toContain('Year')
    expect(labels[3].text()).toContain('Source')
    expect(labels[4].text()).toContain('Notes')
  })

  it('marks required fields with asterisk', () => {
    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    const requiredMarkers = wrapper.findAll('.required')
    expect(requiredMarkers).toHaveLength(1)

    const titleLabel = wrapper.find('label[for="title"]')
    expect(titleLabel.text()).toContain('*')
  })

  it('renders text input for text type fields', () => {
    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    const artistInput = wrapper.find('input#artist')
    expect(artistInput.exists()).toBe(true)
    expect(artistInput.attributes('type')).toBe('text')
  })

  it('renders number input for number type fields', () => {
    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    const yearInput = wrapper.find('input#year')
    expect(yearInput.exists()).toBe(true)
    expect(yearInput.attributes('type')).toBe('number')
  })

  it('renders textarea for textarea type fields', () => {
    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    const notesTextarea = wrapper.find('textarea#notes')
    expect(notesTextarea.exists()).toBe(true)
    expect(notesTextarea.attributes('rows')).toBe('3')
  })

  it('renders select with options for select type fields', () => {
    const wrapper = mount(ItemForm, {
      props: { collection: bikeCollection },
    })

    const partTypeSelect = wrapper.find('select#partType')
    expect(partTypeSelect.exists()).toBe(true)

    const options = partTypeSelect.findAll('option')
    expect(options).toHaveLength(5) // "-- Select --" + 4 options
    expect(options[0].text()).toBe('-- Select --')
    expect(options[1].text()).toBe('Frame')
    expect(options[2].text()).toBe('Brakes')
    expect(options[3].text()).toBe('Tires')
    expect(options[4].text()).toBe('Other')
  })

  it('applies placeholder to fields with placeholder defined', () => {
    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    const sourceInput = wrapper.find('input#source')
    expect(sourceInput.attributes('placeholder')).toBe('Where acquired')
  })

  it('pre-fills values when editing an existing item', () => {
    const existingItem: CollectionItem = {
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
    }

    const wrapper = mount(ItemForm, {
      props: {
        collection: vinylCollection,
        item: existingItem,
      },
    })

    expect((wrapper.find('input#artist').element as HTMLInputElement).value).toBe('Pink Floyd')
    expect((wrapper.find('input#title').element as HTMLInputElement).value).toBe(
      'The Dark Side of the Moon',
    )
    expect((wrapper.find('input#year').element as HTMLInputElement).value).toBe('1973')
    expect((wrapper.find('input#source').element as HTMLInputElement).value).toBe('Record store')
    expect((wrapper.find('textarea#notes').element as HTMLTextAreaElement).value).toBe(
      'Excellent condition',
    )
  })

  it('validates required fields before submit', async () => {
    const alertMock = vi.fn()
    vi.stubGlobal('alert', alertMock)

    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    await wrapper.find('form').trigger('submit.prevent')

    expect(alertMock).toHaveBeenCalledWith('Title is required')
    expect(wrapper.emitted('submit')).toBeUndefined()
  })

  it('emits submit with form data when validation passes', async () => {
    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    await wrapper.find('input#title').setValue('Abbey Road')
    await wrapper.find('input#artist').setValue('The Beatles')
    await wrapper.find('input#year').setValue('1969')

    await wrapper.find('form').trigger('submit.prevent')

    expect(wrapper.emitted('submit')).toHaveLength(1)
    expect(wrapper.emitted('submit')?.[0]).toEqual([
      {
        values: {
          artist: 'The Beatles',
          title: 'Abbey Road',
          year: 1969,
          source: null,
          notes: null,
        },
      },
    ])
  })

  it('converts empty strings to null in submit data', async () => {
    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    await wrapper.find('input#title').setValue('Test Title')
    await wrapper.find('input#artist').setValue('')

    await wrapper.find('form').trigger('submit.prevent')

    const submitData = wrapper.emitted('submit')?.[0]?.[0] as { values: Record<string, string | number | null> }
    expect(submitData.values.artist).toBe(null)
  })

  it('emits cancel when cancel button clicked', async () => {
    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    await wrapper.find('.cancel-button').trigger('click')

    expect(wrapper.emitted('cancel')).toHaveLength(1)
  })

  it('shows correct button text for create mode', () => {
    const wrapper = mount(ItemForm, {
      props: { collection: vinylCollection },
    })

    const submitButton = wrapper.find('.submit-button')
    expect(submitButton.text()).toBe('Create')
  })

  it('shows correct button text for edit mode', () => {
    const existingItem: CollectionItem = {
      id: 'vinyl-1',
      collectionId: 'vinyl',
      values: { title: 'Test' },
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
    }

    const wrapper = mount(ItemForm, {
      props: {
        collection: vinylCollection,
        item: existingItem,
      },
    })

    const submitButton = wrapper.find('.submit-button')
    expect(submitButton.text()).toBe('Update')
  })

  it('disables buttons when loading', () => {
    const wrapper = mount(ItemForm, {
      props: {
        collection: vinylCollection,
        loading: true,
      },
    })

    const submitButton = wrapper.find('.submit-button')
    const cancelButton = wrapper.find('.cancel-button')

    expect(submitButton.attributes('disabled')).toBeDefined()
    expect(cancelButton.attributes('disabled')).toBeDefined()
  })

  it('shows loading text on submit button when loading', () => {
    const wrapper = mount(ItemForm, {
      props: {
        collection: vinylCollection,
        loading: true,
      },
    })

    const submitButton = wrapper.find('.submit-button')
    expect(submitButton.text()).toBe('Saving...')
  })

  it('handles select field with null value correctly', async () => {
    const wrapper = mount(ItemForm, {
      props: { collection: bikeCollection },
    })

    await wrapper.find('select#partType').setValue('Frame')

    await wrapper.find('form').trigger('submit.prevent')

    const submitData = wrapper.emitted('submit')?.[0]?.[0] as { values: Record<string, string | number | null> }
    expect(submitData.values.partType).toBe('Frame')
  })

  it('validates select field as required', async () => {
    const alertMock = vi.fn()
    vi.stubGlobal('alert', alertMock)

    const wrapper = mount(ItemForm, {
      props: { collection: bikeCollection },
    })

    // Leave select at default "-- Select --" (null value)
    await wrapper.find('form').trigger('submit.prevent')

    expect(alertMock).toHaveBeenCalledWith('Part Type is required')
    expect(wrapper.emitted('submit')).toBeUndefined()
  })

  it('updates form when item prop changes', async () => {
    const item1: CollectionItem = {
      id: 'vinyl-1',
      collectionId: 'vinyl',
      values: { title: 'First Title' },
      createdAt: '2024-01-15T10:30:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
    }

    const wrapper = mount(ItemForm, {
      props: {
        collection: vinylCollection,
        item: item1,
      },
    })

    expect((wrapper.find('input#title').element as HTMLInputElement).value).toBe('First Title')

    const item2: CollectionItem = {
      id: 'vinyl-2',
      collectionId: 'vinyl',
      values: { title: 'Second Title' },
      createdAt: '2024-01-16T10:30:00Z',
      updatedAt: '2024-01-16T10:30:00Z',
    }

    await wrapper.setProps({ item: item2 })

    expect((wrapper.find('input#title').element as HTMLInputElement).value).toBe('Second Title')
  })
})
