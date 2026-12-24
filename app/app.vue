<script setup lang="ts">
import { cjkCssHrefsFor } from '~/lib/cjkFonts'

// 首绘前定主题：<head> 里一段同步的内联脚本，系统偏好暗色就给 <html> 加 theme-dark，
// 在 <body> 画出来之前跑完，所以暗色设备的第一帧就是夜间。只加不删：服务端发出的 HTML
// 从不带这个类，浅色是样式表的默认，没有东西要摘，也就没有水合不一致（Vue 不管 <html>
// 的 class，unhead 只摘它自己加的属性）。没有存储的偏好，也没有切换器。
useHead({
  script: [{
    key: 'theme-prepaint',
    innerHTML: 'try{if(window.matchMedia&&window.matchMedia(\'(prefers-color-scheme: dark)\').matches)document.documentElement.classList.add(\'theme-dark\')}catch(e){}',
    tagPriority: 'critical',
  }],
})

// @nuxtjs/i18n v9 does not set <html lang> unless the locale head is wired up
// explicitly. Without it the :lang(zh-Hant) font-stack override in
// tailwind.css is dead. `seo: false` keeps this to lang/dir only.
// i18n v9 types this as unhead-v2 Record<string, string>; nuxt 4.5 bundles
// unhead v3 whose htmlAttrs use literal unions, so unwrap the two attrs
// this call exists for instead of passing the ref through.
const i18nHead = useLocaleHead({ seo: false })
useHead(() => ({
  htmlAttrs: {
    lang: i18nHead.value.htmlAttrs.lang,
    dir: i18nHead.value.htmlAttrs.dir as 'ltr' | 'rtl' | 'auto' | undefined,
  },
}))

// Locale-conditional Noto CJK sans (FONTS.md §3): each tier tries the platform's
// own face first and downloads Noto only for a weight the platform lacks. en loads
// nothing here — it runs on the system chain in tailwind.css. The font CSS is
// unicode-range split, so a page only downloads glyph chunks it actually renders;
// font-display:swap keeps text visible meanwhile. No origin is preconnected: the
// platform may have every weight the page needs, and then nothing is downloaded.
const { locale } = useI18n()
useHead(() => ({
  link: cjkCssHrefsFor(locale.value).map(href => ({ rel: 'stylesheet' as const, href })),
}))

// The ground's wash overscans the page box by 16px (aurora-ground). overflow-clip
// keeps that out of the document's scroll size; overflow-hidden would too, but it
// makes the box a scroll container, which breaks any sticky descendant (DESIGN.md §10).
</script>

<template>
  <div class="min-h-dvh overflow-clip bg-bg-soft aurora-ground text-ink flex flex-col">
    <SiteHeader />
    <NuxtPage />
  </div>
</template>
