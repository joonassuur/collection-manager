import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, CreateUserDto } from '@/types/collection'
import { createApiClient } from '@/api/client'

const apiClient = createApiClient()

export const useUsersStore = defineStore('users', () => {
  const users = ref<User[]>([])
  const activeUserId = ref<string | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const activeUser = computed(() => {
    if (!activeUserId.value) return null
    return users.value.find((u) => u.id === activeUserId.value) ?? null
  })

  async function fetchUsers() {
    loading.value = true
    error.value = null
    try {
      users.value = await apiClient.getUsers()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to fetch users'
    } finally {
      loading.value = false
    }
  }

  async function createUser(data: CreateUserDto) {
    loading.value = true
    error.value = null
    try {
      const newUser = await apiClient.createUser(data)
      users.value.push(newUser)
      return newUser
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to create user'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function deleteUser(id: string) {
    loading.value = true
    error.value = null
    try {
      await apiClient.deleteUser(id)
      users.value = users.value.filter((u) => u.id !== id)
      if (activeUserId.value === id) {
        activeUserId.value = null
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to delete user'
      throw e
    } finally {
      loading.value = false
    }
  }

  function setActiveUser(id: string | null) {
    activeUserId.value = id
  }

  return {
    users,
    activeUserId,
    activeUser,
    loading,
    error,
    fetchUsers,
    createUser,
    deleteUser,
    setActiveUser,
  }
})
