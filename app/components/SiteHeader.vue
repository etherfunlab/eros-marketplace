<script setup lang="ts">
import { computed } from 'vue'
import { LOCALES } from '~~/i18n/locales'

const { locale } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const route = useRoute()

// As wide as the page below it: the listing page is narrower than the catalogue.
const width = computed(() => route.params.slug ? 'max-w-6xl' : 'max-w-7xl')
</script>

<template>
  <header :class="['w-full mx-auto px-6 md:px-8 pt-6 flex flex-wrap items-center justify-between gap-3', width]">
    <NuxtLink :to="localePath('/')" class="text-base font-medium text-ink">{{ $t('market.title') }}</NuxtLink>
    <nav class="flex flex-wrap items-center gap-3">
      <NuxtLink
        v-for="l in LOCALES"
        :key="l.code"
        :to="switchLocalePath(l.code)"
        :lang="l.language"
        :aria-current="l.code === locale ? 'true' : undefined"
        :class="['pill', l.code === locale ? 'pill-active' : '']"
      >{{ l.name }}</NuxtLink>
    </nav>
  </header>
</template>
