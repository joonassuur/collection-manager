<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUsersStore } from '@/stores/users'
import { useCollectionsStore } from '@/stores/collections'
import UserSelector from '@/components/users/UserSelector.vue'
import CollectionSelector from '@/components/collections/CollectionSelector.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import type { Collection, User } from '@/types/collection'

const router = useRouter()
const usersStore = useUsersStore()
const collectionsStore = useCollectionsStore()

const userCollections = computed(() => {
  if (!usersStore.activeUser) return []
  return collectionsStore.collections.filter(
    (c) => c.owner === usersStore.activeUser!.name
  )
})

onMounted(async () => {
  await usersStore.fetchUsers()
  if (collectionsStore.collections.length === 0) {
    await collectionsStore.fetchCollections()
  }
})

function selectUser(user: User) {
  usersStore.setActiveUser(user.id)
}

async function addUser(name: string) {
  const newUser = await usersStore.createUser({ name })
  usersStore.setActiveUser(newUser.id)
}

async function deleteUser(user: User) {
  await usersStore.deleteUser(user.id)
}

function selectCollection(collection: Collection) {
  collectionsStore.setActiveCollection(collection.id)
  router.push({ name: 'collection', params: { id: collection.id } })
}

async function addCollection(name: string) {
  if (!usersStore.activeUser) return
  await collectionsStore.createCollection({
    name,
    owner: usersStore.activeUser.name,
  })
}

async function deleteCollection(collection: Collection) {
  await collectionsStore.deleteCollection(collection.id)
}
</script>

<template>
  <div class="home-view">
    <div class="container">
      <div class="header">
        <h1>Collection Manager</h1>
        <p>Select a user to view their collections</p>
      </div>

      <LoadingSpinner v-if="usersStore.loading" message="Loading users..." />

      <div v-else-if="usersStore.error" class="error">
        {{ usersStore.error }}
      </div>

      <template v-else>
        <section class="users-section">
          <h2>Users</h2>
          <UserSelector
            :users="usersStore.users"
            :active-id="usersStore.activeUserId"
            :loading="usersStore.loading"
            @select="selectUser"
            @add="addUser"
            @delete="deleteUser"
          />
        </section>

        <section v-if="usersStore.activeUser" class="collections-section">
          <h2>{{ usersStore.activeUser.name }}'s Collections</h2>

          <CollectionSelector
            :collections="userCollections"
            :active-id="collectionsStore.activeCollectionId"
            @select="selectCollection"
            @add="addCollection"
            @delete="deleteCollection"
          />
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.home-view {
  padding: 2rem 0;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.header {
  text-align: center;
  margin-bottom: 2rem;
}

.header h1 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.header p {
  margin: 0;
  color: #666;
  font-size: 1.125rem;
}

.users-section,
.collections-section {
  margin-bottom: 3rem;
}

.users-section h2,
.collections-section h2 {
  text-align: center;
  color: #2c3e50;
  margin-bottom: 1.5rem;
  font-size: 1.25rem;
}

.error {
  padding: 1rem;
  background: #f8d7da;
  color: #721c24;
  border-radius: 4px;
  text-align: center;
}

.empty-state {
  text-align: center;
  padding: 2rem;
  color: #666;
  background: #f9f9f9;
  border-radius: 8px;
}
</style>
