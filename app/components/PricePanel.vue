<script setup lang="ts">
import { computed } from 'vue'
import type { PublicListing } from '~~/shared/listing'

defineProps<{ listing: PublicListing }>()

const { t } = useI18n()

// The message is split at {n} so the unit can be set smaller than the number.
const points = computed(() => t('market.card.points', { n: '{n}' }).split('{n}'))
</script>

<template>
  <div class="rounded-2xl border border-brand-primary/15 bg-brand-primary/8 p-5 mt-5">
    <div class="text-xs uppercase tracking-wider text-ink-muted">{{ $t('market.detail.price_label') }}</div>
    <div class="text-3xl font-normal text-ink mt-2 tabular-nums">
      <template v-if="listing.pricePoints === 0">{{ $t('market.card.free') }}</template>
      <template v-else>
        {{ points[0] }}{{ listing.pricePoints }}
        <span class="text-base font-normal text-ink-muted">{{ points[1]?.trim() }}</span>
      </template>
    </div>
    <div v-if="listing.pricePoints === 0" class="flex gap-3 mt-4">
      <a :href="`/api/listings/${listing.slug}/card`" class="btn-primary flex-1">{{ $t('market.detail.download') }}</a>
    </div>
    <p v-if="listing.nsfw" class="text-sm text-ink-muted mt-3">{{ $t('market.detail.nsfw_notice') }}</p>
  </div>
</template>
