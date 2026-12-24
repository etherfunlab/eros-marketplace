<script setup lang="ts">
import { computed, ref } from 'vue'
import ListingGrid from '~/components/ListingGrid.vue'
import MarketToolbar from '~/components/MarketToolbar.vue'
import { filterListings, type MarketFilter, type MarketSort } from '~/utils/filterListings'

const { locale, t } = useI18n()
useSeoMeta({
  title: () => t('market.seo.index_title'),
  description: () => t('market.seo.index_description'),
})

const filter = ref<MarketFilter>('all')
const sort = ref<MarketSort>('recent')
const search = ref('')

// The database client retries on its own; a second round here would only delay the error page.
const { data, error } = await useFetch('/api/listings', { retry: 0 })
// Never the empty state: that would say there are no characters.
if (error.value || !data.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 500, statusMessage: error.value?.statusMessage, fatal: true })
}
const all = data.value

const listings = computed(() => filterListings(all, {
  search: search.value,
  filter: filter.value,
  sort: sort.value,
  locale: locale.value,
  now: Date.now(),
}))
</script>

<template>
  <main class="flex-1 max-w-7xl w-full mx-auto px-6 md:px-8 py-10 md:py-12 flex flex-col gap-8">
    <header class="flex flex-col gap-3">
      <h1 class="text-3xl md:text-4xl font-medium text-ink">{{ $t('market.title') }}</h1>
      <p class="text-base text-ink-muted">{{ $t('market.subtitle') }}</p>
    </header>
    <MarketToolbar v-model:filter="filter" v-model:sort="sort" v-model:search="search" />
    <ListingGrid :listings="listings" />
  </main>
</template>
