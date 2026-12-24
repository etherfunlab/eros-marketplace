<script setup lang="ts">
import type { PublicListing } from '~~/shared/listing'
import ListingCard from './ListingCard.vue'

defineProps<{ listings: PublicListing[] }>()
</script>

<template>
  <div v-if="listings.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
    <ListingCard v-for="l in listings" :key="l.slug" :listing="l" />
  </div>
  <div v-else class="glass-card p-8 text-center text-ink-muted">{{ $t('market.empty') }}</div>
</template>
