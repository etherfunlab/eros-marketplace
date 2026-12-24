<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import { pickLocalized } from '~~/shared/listing'
import PricePanel from '~/components/PricePanel.vue'
import { ACCENT_GRADIENT } from '~/utils/accentGradient'

const { locale, t } = useI18n()
const slug = String(useRoute().params.slug)

// The database client retries on its own; a second round here would only delay the error page.
const { data, error } = await useFetch(`/api/listings/${encodeURIComponent(slug)}`, { retry: 0 })
if (error.value || !data.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 500, statusMessage: error.value?.statusMessage, fatal: true })
}
const listing = data.value

useSeoMeta({
  title: () => t('market.seo.detail_title', { name: listing.name }),
  description: () => t('market.seo.detail_description', { name: listing.name }),
})

const paragraphs = computed(() =>
  pickLocalized(listing.description, locale.value).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean))

// A server-rendered image can fail before hydration, when no listener hears its error event.
const cover = useTemplateRef<HTMLImageElement>('cover')
const coverFailed = ref(false)
onMounted(() => {
  if (cover.value?.complete && cover.value.naturalWidth === 0) coverFailed.value = true
})
</script>

<template>
  <main class="flex-1 max-w-6xl w-full mx-auto px-6 md:px-8 py-10 md:py-12">
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div :class="['aspect-square rounded-4xl shadow-soft bg-linear-to-br max-h-[560px] w-full flex items-center justify-center', ACCENT_GRADIENT[listing.accent]]">
        <img
          v-if="!coverFailed"
          ref="cover"
          :src="listing.coverUrl"
          :alt="listing.name"
          class="w-3/5 h-3/5 object-contain drop-shadow-md"
          @error="coverFailed = true"
        >
      </div>
      <div class="glass-card p-8 flex flex-col gap-4">
        <div v-if="listing.nsfw" class="flex">
          <span class="inline-flex items-center gap-1 whitespace-nowrap shrink-0 px-2 py-0.5 rounded-full text-[11px] font-medium bg-danger text-white">{{ $t('market.card.nsfw') }}</span>
        </div>
        <h1 class="text-3xl md:text-4xl font-medium text-ink leading-tight">{{ listing.name }}</h1>
        <p class="text-base text-ink-muted">{{ pickLocalized(listing.tagline, locale) }}</p>
        <div class="flex flex-wrap gap-1.5 mt-2">
          <span
            v-for="tag in pickLocalized(listing.tags, locale)"
            :key="tag"
            class="px-2.5 py-1 rounded-full bg-brand-accent/8 text-[color:var(--color-brand-accent)] text-xs font-medium"
          >{{ tag }}</span>
        </div>
        <PricePanel :listing="listing" />
        <div class="rounded-2xl border border-hairline bg-surface-inset p-5">
          <div class="text-xs uppercase tracking-wider text-ink-muted">{{ $t('market.detail.byoc_heading') }}</div>
          <p class="text-sm text-ink-muted mt-1">{{ $t('market.detail.byoc_limits') }}</p>
        </div>
      </div>
    </div>
    <section class="glass-card p-8 mt-10">
      <h2 class="text-sm font-semibold uppercase tracking-wider text-ink-muted">{{ $t('market.detail.about_heading') }}</h2>
      <div class="mt-4 flex flex-col gap-4 text-base text-ink leading-relaxed">
        <p v-for="(paragraph, i) in paragraphs" :key="i">{{ paragraph }}</p>
      </div>
    </section>
  </main>
</template>
