#!/usr/bin/env node
// Generates multi-source @font-face CSS for the CJK sans web fonts linked by
// app/app.vue, plus a local copy of the fontsource WOFF2 files.
//
// Each locale's Noto Sans variable face covers 点 / 按钮 / 名 (FONTS.md §1),
// with one source order per @font-face (tried in this order at the browser):
//   1. fonts.gstatic.com   — Google Fonts (preferred)
//   2. cdn.jsdelivr.net    — fontsource (fallback when Google is blocked / slow)
//   3. /fonts/cjk/{...}    — locally served copy (last-resort fallback)
//
// The same file also carries the 读 tier — one block per fontsource chunk,
// src = local(every platform's own CJK UI face) → jsdelivr → /fonts/cjk
// (FONTS.md §3). Together they serve the four tiers 读 / 点 / 按钮 / 名.
//
// The four weights are read from the stylesheet's --font-weight-* tokens: the
// lowest is the read tier, the other three are the variable face's range.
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

// One variable family per CJK locale (zh → SC, zh-hant → HK; en loads none).
// Versions are pinned per package — bump here when a fontsource package
// publishes a new release.
//
// `localNames` is the read tier's local() chain, in priority order: the Apple
// face, the Windows face, the Android/Linux Noto Sans CJK face. local() matches
// a font's full name or its PostScript name, never the family name — faces
// whose two names differ are listed under both. Noto CJK names the Regular
// face: upstream OTC PostScript name + AOSP full name; the bare family name
// would land on wght 100 in the variable build. zh-Hant lists HK before TC.
const TARGETS = [
  { family: 'Noto Sans SC', pkg: 'noto-sans-sc', version: '5.3.0',
    localNames: ['PingFangSC-Medium', 'Microsoft YaHei', 'MicrosoftYaHei', 'NotoSansCJKsc-Regular', 'Noto Sans CJK SC Regular'] },
  { family: 'Noto Sans HK', pkg: 'noto-sans-hk', version: '5.3.0',
    localNames: ['PingFangHK-Medium', 'Microsoft JhengHei', 'MicrosoftJhengHeiRegular', 'NotoSansCJKhk-Regular', 'Noto Sans CJK HK Regular', 'NotoSansCJKtc-Regular', 'Noto Sans CJK TC Regular'] },
]

// 点 / 按钮 / 名 = Noto 真正买来的三档（FONTS.md §3）；读档住在下面的读层里
// （各平台系统字面的 local() 打头）。Google 对任何子区间返回同一批 slice，但
// descriptor 必须与 fontsource 块一致，块间 fail-over 才成立。
// 比读档更细的漏网请求就近落到读层 —— 地板仍是读档。
const WEIGHTS = [...(await fs.readFile(STYLESHEET, 'utf8')).matchAll(/--font-weight-[\w-]+:\s*(\d+);/g)]
  .map(m => Number(m[1]))
  .sort((a, b) => a - b)
if (WEIGHTS.length !== 4) {
  throw new Error(`Expected four --font-weight-* tokens in ${path.relative(PROJECT_ROOT, STYLESHEET)}, found ${WEIGHTS.length}.`)
}
const READ_WEIGHT = String(WEIGHTS[0])
const VAR_RANGE = `${WEIGHTS[1]} ${WEIGHTS[3]}`

// Google Fonts CSS API returns abbreviated CSS (latin only, sometimes legacy
// formats) for minimal/unknown user agents — pretend to be Chrome so we get
// the full chunked WOFF2 form.
const CHROME_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

// Cap concurrent jsdelivr fetches — each family has ~100 chunked subsets,
// so without a cap we'd open hundreds of parallel sockets and trigger
// jsdelivr's per-IP rate limit (and unstable proxies drop long-running
// HTTP/2 streams mid-batch).
const DOWNLOAD_CONCURRENCY = 4
const RETRY_ATTEMPTS = 5
const RETRY_BASE_MS = 500

// src: url(./files/{name}.woff2) format('woff2-variations'), url(./files/{name}.woff) format('woff');
const FONTSOURCE_SRC_RE = /src:\s*url\(\.\/files\/([\w-]+\.woff2)\)\s*format\('woff2(?:-variations)?'\)(?:,\s*url\(\.\/files\/[\w-]+\.woff\)\s*format\('woff'\))?;/g

async function main() {
  await fs.mkdir(CSS_OUT_DIR, { recursive: true })
  await fs.mkdir(WOFF2_OUT_DIR, { recursive: true })
  for (const target of TARGETS) {
    await build(target)
  }
  console.log('done.')
}

async function build(target) {
  console.log(`→ ${target.family} variable ${VAR_RANGE} + read ${READ_WEIGHT}`)

  const [rawFontsourceCss, googleCss] = await Promise.all([
    fetchText(`https://cdn.jsdelivr.net/npm/@fontsource-variable/${target.pkg}@${target.version}/wght.css`),
    fetchText(
      `https://fonts.googleapis.com/css2?family=${encodeFamily(target.family)}:wght@${VAR_RANGE.replace(' ', '..')}&display=swap`,
      { 'User-Agent': CHROME_UA },
    ),
  ])

  // fontsource names variable families '<Family> Variable' and declares the
  // full 100–900 axis; Google uses the plain family name and the requested
  // sub-range. Normalize fontsource onto Google's descriptors — CSS only
  // treats two @font-face rules as alternatives for each other when family,
  // weight and style all match, which is what the block stacking below needs.
  const fontsourceCss = rawFontsourceCss
    .replaceAll(`'${target.family} Variable'`, `'${target.family}'`)
    .replaceAll('font-weight: 100 900;', `font-weight: ${VAR_RANGE};`)

  const woff2Filenames = extractFontsourceWoff2Filenames(fontsourceCss)
  if (woff2Filenames.size === 0) {
    throw new Error(`No woff2 filenames found in fontsource CSS for ${target.pkg} — check the regex.`)
  }
  await downloadWoff2Files(target, woff2Filenames)

  // Per CSS Fonts spec, when multiple @font-face rules share family + weight
  // + style, the LAST matching rule is selected. To get the fail-over order
  // gstatic → jsdelivr → local, the CSS blocks are emitted in REVERSE
  // priority order. When the active block's src list fails entirely, the
  // browser re-runs matching without that block and the next-last takes
  // over — chaining produces the priority order at runtime.
  const blocks = [
    ['Fallback tier — fontsource via jsdelivr, then local.',
      rewriteFontsourceSrc(fontsourceCss, target)],
    ['Preferred tier — Google Fonts (gstatic). Last block = first preference.',
      googleCss.trim()],
    [`Read tier (weight ${READ_WEIGHT}) — each platform's CJK UI face via local() first, fontsource chunking (jsdelivr → /fonts/cjk) as the floor for platforms with none (FONTS.md §3).`,
      buildReadLayer(fontsourceCss, target)],
  ]

  const out = [
    `/* ${target.family} var — generated by scripts/download-cjk-fonts.mjs */`,
    `/* Weight ${VAR_RANGE}: gstatic → jsdelivr → /fonts/cjk (local). */`,
    `/* Weight ${READ_WEIGHT} (read tier): local(${target.localNames.join(' / ')}) → jsdelivr → /fonts/cjk. */`,
    `/* Do not edit by hand. Re-run \`bun run fonts:cjk\` after bumping the */`,
    `/* package version in scripts/download-cjk-fonts.mjs. */`,
    ``,
    ...blocks.flatMap(([label, body]) => [`/* ${label} */`, body, ``]),
  ].join('\n')

  const outFile = path.join(CSS_OUT_DIR, `${target.pkg}-var.css`)
  await fs.writeFile(outFile, out)
  console.log(`   ✓ wrote ${path.relative(PROJECT_ROOT, outFile)}`)
}

// Rewrites each fontsource src to cdn.jsdelivr.net/..., /fonts/cjk/{name}.woff2
// (browser fail-over within the src list). Drops the .woff entry — every
// browser we care about supports woff2. Variable files declare
// format('woff2-variations'); emit plain format('woff2') so both blocks match
// Google's descriptor exactly.
function rewriteFontsourceSrc(css, target) {
  const jsdelivrBase = `https://cdn.jsdelivr.net/npm/@fontsource-variable/${target.pkg}@${target.version}`
  return css.replace(FONTSOURCE_SRC_RE, (_m, filename) =>
    `src: url(${jsdelivrBase}/files/${filename}) format('woff2'),\n` +
    `       url(/fonts/cjk/${filename}) format('woff2');`,
  ).trim()
}

// 读层（FONTS.md §3）：每 chunk 一条读档字重的面，src 为
// local(各平台系统字面) → jsdelivr → /fonts/cjk。url 只有没有任何系统 CJK 字面的
// 平台（含 Brave 类挡 local 的浏览器）会走，同源 /fonts/cjk 垫底保证可达。
function buildReadLayer(css, target) {
  const jsdelivrBase = `https://cdn.jsdelivr.net/npm/@fontsource-variable/${target.pkg}@${target.version}`
  const locals = target.localNames.map(n => `local('${n}')`).join(', ')
  return css
    .replaceAll(`font-weight: ${VAR_RANGE};`, `font-weight: ${READ_WEIGHT};`)
    .replace(FONTSOURCE_SRC_RE, (_m, filename) =>
      `src: ${locals},\n` +
      `       url(${jsdelivrBase}/files/${filename}) format('woff2'),\n` +
      `       url(/fonts/cjk/${filename}) format('woff2');`)
    .trim()
}

function extractFontsourceWoff2Filenames(css) {
  const re = /url\(\.\/files\/([\w-]+\.woff2)\)/g
  const set = new Set()
  let m
  while ((m = re.exec(css)) !== null) set.add(m[1])
  return set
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

async function fetchText(url, headers = {}) {
  return withRetry(`fetch ${url}`, async () => {
    const res = await fetch(url, { headers })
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

function encodeFamily(name) {
  // Google Fonts API uses '+' as the space separator in the family= param.
  return name.replace(/ /g, '+')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
