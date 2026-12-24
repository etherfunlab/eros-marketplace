#!/usr/bin/env node
// Generates multi-source @font-face CSS for the CJK sans web fonts linked by
// app/app.vue, plus a local copy of the fontsource WOFF2 files.
//
// Each file carries one face per weight tier per fontsource chunk (FONTS.md §3):
// src = local(the platform faces that really have this weight) → jsdelivr →
// /fonts/cjk. Every tier points at the same variable woff2, so a chunk is
// fetched once however many tiers need it. unicode-range is clipped to the CJK
// blocks: Latin, digits, symbols and emoji belong to the system face.
//
// The four weights are read from the stylesheet's --font-weight-* tokens.
//
// Output:
//   public/css/cjk/{pkg}-var.css        ← checked into git
//   public/fonts/cjk/*.woff2            ← gitignored, regenerate via this script
//
// Usage: `bun run fonts:cjk`

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const STYLESHEET = path.join(PROJECT_ROOT, 'app/assets/css/tailwind.css')
const CSS_OUT_DIR = path.join(PROJECT_ROOT, 'public/css/cjk')
const WOFF2_OUT_DIR = path.join(PROJECT_ROOT, 'public/fonts/cjk')

// FONTS.md §1 的四档，从样式表的 --font-weight-* 读出来，不在这里另写一份。
const WEIGHTS = [...(await fs.readFile(STYLESHEET, 'utf8')).matchAll(/--font-weight-[\w-]+:\s*(\d+);/g)]
  .map(m => Number(m[1]))
  .sort((a, b) => a - b)
if (WEIGHTS.length !== 4) {
  throw new Error(`Expected four --font-weight-* tokens in ${path.relative(PROJECT_ROOT, STYLESHEET)}, found ${WEIGHTS.length}.`)
}
const [READ, TAP, BUTTON, NAME] = WEIGHTS

// One variable family per Chinese locale (zh → SC, zh-hant → HK; en loads none).
// Versions are pinned per package — bump here when a fontsource package
// publishes a new release.
//
// `tiers` emits one face per key: the key is the face's font-weight, the value
// its local() chain in priority order; an empty chain means no platform has that
// weight. From the first weight a platform lacks upwards everything is Noto, so
// YaHei / JhengHei Bold (700, with no 600 below it) are deliberately absent.
//
// local() matches a font's full name or its PostScript name, never the family
// name — faces whose two names differ are listed under both. Noto CJK names the
// Regular face: the bare family name would land on wght 100 in the variable
// build. zh-Hant lists HK before TC.
const TARGETS = [
  { family: 'Noto Sans SC', pkg: 'noto-sans-sc', version: '5.3.0',
    tiers: {
      [READ]: ['PingFangSC-Medium', 'Microsoft YaHei', 'MicrosoftYaHei', 'NotoSansCJKsc-Regular', 'Noto Sans CJK SC Regular'],
      [TAP]: ['PingFangSC-Semibold'],
      [`${BUTTON} ${NAME}`]: [],
    } },
  { family: 'Noto Sans HK', pkg: 'noto-sans-hk', version: '5.3.0',
    tiers: {
      [READ]: ['PingFangHK-Medium', 'Microsoft JhengHei', 'MicrosoftJhengHeiRegular', 'NotoSansCJKhk-Regular', 'Noto Sans CJK HK Regular', 'NotoSansCJKtc-Regular', 'Noto Sans CJK TC Regular'],
      [TAP]: ['PingFangHK-Semibold'],
      [`${BUTTON} ${NAME}`]: [],
    } },
]

// unicode-range 只留这些区段（FONTS.md §3）。
const CJK_BLOCKS = [
  [0x2E80, 0x9FFF], [0xA960, 0xA97F], [0xAC00, 0xD7FF], [0xF900, 0xFAFF], [0xFE10, 0xFE1F],
  [0xFE30, 0xFE4F], [0xFF00, 0xFFEF], [0x1B000, 0x1B16F], [0x20000, 0x3FFFF],
]

// Cap concurrent jsdelivr fetches — each family has ~100 chunked subsets,
// so without a cap we'd open hundreds of parallel sockets and trigger
// jsdelivr's per-IP rate limit (and unstable proxies drop long-running
// HTTP/2 streams mid-batch).
const DOWNLOAD_CONCURRENCY = 4
const RETRY_ATTEMPTS = 5
const RETRY_BASE_MS = 500

async function main() {
  await fs.mkdir(CSS_OUT_DIR, { recursive: true })
  await fs.mkdir(WOFF2_OUT_DIR, { recursive: true })
  for (const target of TARGETS) {
    await build(target)
  }
  console.log('done.')
}

async function build(target) {
  console.log(`→ ${target.family} ${Object.keys(target.tiers).join(' / ')}`)
  const css = await fetchText(`https://cdn.jsdelivr.net/npm/@fontsource-variable/${target.pkg}@${target.version}/wght.css`)
  const chunks = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)]
    .map(([, body]) => {
      const file = body.match(/url\(\.\/files\/([\w-]+\.woff2)\)/)?.[1]
      const range = body.match(/unicode-range:\s*([^;]+);/)?.[1]
      if (!file || !range) throw new Error(`Unexpected fontsource CSS shape for ${target.pkg} — check the regexes.`)
      return { file, range: clipToCjk(range) }
    })
    .filter(c => c.range)
  if (chunks.length === 0) throw new Error(`No CJK chunk found in fontsource CSS for ${target.pkg}.`)
  await downloadWoff2Files(target, chunks.map(c => c.file))

  const base = `https://cdn.jsdelivr.net/npm/@fontsource-variable/${target.pkg}@${target.version}/files`
  const face = (weight, locals, { file, range }) => [
    `@font-face {`,
    `  font-family: '${target.family}';`,
    `  font-style: normal;`,
    `  font-display: swap;`,
    `  font-weight: ${weight};`,
    `  src: ${[...locals.map(n => `local('${n}')`), `url(${base}/${file}) format('woff2')`, `url(/fonts/cjk/${file}) format('woff2')`].join(', ')};`,
    `  unicode-range: ${range};`,
    `}`,
  ].join('\n')

  await writeCss(target, [
    `/* Source priority at runtime: local(platform face) → jsdelivr → /fonts/cjk (FONTS.md §3). */`,
  ], Object.entries(target.tiers).map(([weight, locals]) =>
    [`Weight ${weight}: ${locals.length ? `local(${locals.join(' / ')}) first` : 'no platform face, Noto only'}.`,
      chunks.map(c => face(weight, locals, c)).join('\n')]))
}

// 'U+0-FF,U+4E00-4E0A' → the parts inside CJK_BLOCKS; '' when nothing is left.
function clipToCjk(range) {
  return range.split(',').flatMap(part => {
    const [lo, hi = lo] = part.trim().replace(/^U\+/i, '').split('-').map(h => parseInt(h, 16))
    return CJK_BLOCKS
      .map(([a, b]) => [Math.max(lo, a), Math.min(hi, b)])
      .filter(([a, b]) => a <= b)
      .map(([a, b]) => `U+${a.toString(16)}${a === b ? '' : `-${b.toString(16)}`}`)
  }).join(',')
}

async function writeCss(target, notes, blocks) {
  const out = [
    `/* ${target.family} var — generated by scripts/download-cjk-fonts.mjs */`,
    ...notes,
    `/* Do not edit by hand. Re-run \`bun run fonts:cjk\` after bumping the */`,
    `/* package version in scripts/download-cjk-fonts.mjs. */`,
    ``,
    ...blocks.flatMap(([label, body]) => [`/* ${label} */`, body, ``]),
  ].join('\n')

  const outFile = path.join(CSS_OUT_DIR, `${target.pkg}-var.css`)
  await fs.writeFile(outFile, out)
  console.log(`   ✓ wrote ${path.relative(PROJECT_ROOT, outFile)}`)
}

async function downloadWoff2Files(target, filenames) {
  const jsdelivrBase = `https://cdn.jsdelivr.net/npm/@fontsource-variable/${target.pkg}@${target.version}/files`
  const arr = [...filenames]
  console.log(`   ↓ ${arr.length} woff2 files (concurrency ${DOWNLOAD_CONCURRENCY})`)
  for (let i = 0; i < arr.length; i += DOWNLOAD_CONCURRENCY) {
    const batch = arr.slice(i, i + DOWNLOAD_CONCURRENCY)
    await Promise.all(batch.map(f => downloadWoff2(`${jsdelivrBase}/${f}`, path.join(WOFF2_OUT_DIR, f))))
  }
}

async function downloadWoff2(url, outPath) {
  // Files are version-pinned, so contents never change for a given filename
  // — skip the round-trip if it's already on disk.
  if (await fs.stat(outPath).then(() => true, () => false)) return
  const buf = await withRetry(`download ${path.basename(outPath)}`, async () => {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Failed to download ${url}: ${res.status}`)
    return Buffer.from(await res.arrayBuffer())
  })
  await fs.writeFile(outPath, buf)
}

async function fetchText(url) {
  return withRetry(`fetch ${url}`, async () => {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`)
    return await res.text()
  })
}

async function withRetry(label, fn) {
  let lastErr
  for (let attempt = 1; attempt <= RETRY_ATTEMPTS; attempt++) {
    try {
      return await fn()
    }
    catch (err) {
      lastErr = err
      if (attempt === RETRY_ATTEMPTS) break
      const delay = RETRY_BASE_MS * Math.pow(2, attempt - 1)
      console.warn(`   ! ${label} attempt ${attempt}/${RETRY_ATTEMPTS} failed (${err.code ?? err.message}); retrying in ${delay}ms`)
      await new Promise(r => setTimeout(r, delay))
    }
  }
  throw lastErr
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
