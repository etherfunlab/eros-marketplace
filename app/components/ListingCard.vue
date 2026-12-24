<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import { pickLocalized, type PublicListing } from '~~/shared/listing'
import { ACCENT_GRADIENT } from '~/utils/accentGradient'

defineProps<{ listing: PublicListing }>()

const { locale, t } = useI18n()
const localePath = useLocalePath()

// The message is split at {n} so the unit can be set smaller than the number.
const points = computed(() => t('market.card.points', { n: '{n}' }).split('{n}'))

// A server-rendered image can fail before hydration, when no listener hears its error event.
const cover = useTemplateRef<HTMLImageElement>('cover')
const coverFailed = ref(false)
onMounted(() => {
  if (cover.value?.complete && cover.value.naturalWidth === 0) coverFailed.value = true
})
</script>

<template>
  <NuxtLink
    :to="localePath(`/c/${listing.slug}`)"
    class="glass-card overflow-hidden flex flex-col hover:shadow-glow transition-shadow"
  >
    <div :class="['aspect-square relative bg-linear-to-br flex items-center justify-center', ACCENT_GRADIENT[listing.accent]]">
      <img
        v-if="!coverFailed"
        ref="cover"
        :src="listing.coverUrl"
        :alt="listing.name"
        class="w-3/5 h-3/5 object-contain drop-shadow-md"
        @error="coverFailed = true"
      >
      <span
        v-if="listing.nsfw"
        class="inline-flex items-center gap-1 whitespace-nowrap shrink-0 px-2 py-0.5 rounded-full text-[11px] font-medium bg-danger text-white absolute top-3 right-3"
      >{{ $t('market.card.nsfw') }}</span>
    </div>
    <div class="p-4 flex flex-col gap-1.5">
      <div class="text-base font-medium text-ink truncate">{{ listing.name }}</div>
      <div class="text-sm text-ink-muted truncate">{{ pickLocalized(listing.tagline, locale) }}</div>
      <div class="flex flex-wrap gap-1 mt-1">
        <span
          v-for="tag in pickLocalized(listing.tags, locale)"
          :key="tag"
          class="inline-flex items-center gap-1 whitespace-nowrap shrink-0 px-2 py-0.5 rounded-full text-[11px] font-medium bg-brand-accent/10 text-[color:var(--color-brand-accent)]"
        >{{ tag }}</span>
      </div>
      <div class="flex items-end justify-between pt-1.5">
        <div class="text-lg font-medium text-ink tabular-nums">
          <template v-if="listing.pricePoints === 0">{{ $t('market.card.free') }}</template>
          <template v-else>
            {{ points[0] }}{{ listing.pricePoints }}
            <span class="text-xs font-normal text-ink-muted ml-0.5">{{ points[1]?.trim() }}</span>
          </template>
        </div>
      </div>
    </div>
  </NuxtLink>
</template>
