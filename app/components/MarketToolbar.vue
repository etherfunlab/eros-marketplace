<script setup lang="ts">
import type { MarketFilter, MarketSort } from '~/utils/filterListings'

defineProps<{ filter: MarketFilter, sort: MarketSort, search: string }>()

const emit = defineEmits<{
  'update:filter': [value: MarketFilter]
  'update:sort': [value: MarketSort]
  'update:search': [value: string]
}>()

const FILTERS: MarketFilter[] = ['all', 'recent']
const SORTS: MarketSort[] = ['recent', 'price_asc', 'price_desc']
</script>

<template>
  <div class="glass-card p-4 flex flex-wrap items-center gap-3">
    <button
      v-for="f in FILTERS"
      :key="f"
      type="button"
      :aria-pressed="f === filter"
      :class="['pill text-sm px-4 py-1.5', f === filter ? 'pill-active' : '']"
      @click="emit('update:filter', f)"
    >{{ $t(`market.toolbar.${f}`) }}</button>
    <input
      :value="search"
      :placeholder="$t('market.toolbar.search_placeholder')"
      :aria-label="$t('market.toolbar.search_placeholder')"
      class="search-field flex-1 min-w-[220px] px-4 py-1.5 rounded-full bg-white text-sm text-ink border border-ink/10"
      @input="emit('update:search', ($event.target as HTMLInputElement).value)"
    >
    <select
      :value="sort"
      class="pill text-sm px-4 py-1.5 cursor-pointer"
      @change="emit('update:sort', ($event.target as HTMLSelectElement).value as MarketSort)"
    >
      <option v-for="s in SORTS" :key="s" :value="s">{{ $t(`market.toolbar.sort_${s}`) }}</option>
    </select>
  </div>
</template>
