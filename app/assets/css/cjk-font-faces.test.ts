import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// FONTS.md §3 / §5 判据 5：sans 生成物里每一档各自成面。先 local() 点名真有这一档的
// 系统字面，再是同一个变量字体文件的 jsdelivr → /fonts/cjk。档与档不重叠：重叠时各引擎
// 选哪条并不一致。unicode-range 只含中日韩区段，西文、数字、符号与表情归系统字体。
// 生成器：scripts/download-cjk-fonts.mjs。
const CJK_DIR = join(import.meta.dirname, '../../../public/css/cjk')

type Tiers = Record<string, string[]>
interface Face { family: string, weight: string, locals: string[], urls: string[], ranges: [number, number][] }

const CJK_BLOCKS: [number, number][] = [
  [0x2E80, 0x9FFF], [0xA960, 0xA97F], [0xAC00, 0xD7FF], [0xF900, 0xFAFF], [0xFE10, 0xFE1F],
  [0xFE30, 0xFE4F], [0xFF00, 0xFFEF], [0x1B000, 0x1B16F], [0x20000, 0x3FFFF],
]

// 四档的数值只写在样式表里：改了 --font-weight-* 而没重跑生成器，这里红。
const [READ, TAP, BUTTON, NAME] = [...readFileSync(join(import.meta.dirname, 'tailwind.css'), 'utf8')
  .matchAll(/--font-weight-[\w-]+:\s*(\d+);/g)].map(m => Number(m[1])).sort((a, b) => a - b)

// 每档的 local() 名单，顺序即优先级；空 = 没有平台有这一档，直接 Noto。
const TIERS: Record<string, Tiers> = {
  'noto-sans-sc': {
    [`${READ}`]: ['PingFangSC-Medium', 'Microsoft YaHei', 'MicrosoftYaHei', 'NotoSansCJKsc-Regular', 'Noto Sans CJK SC Regular'],
    [`${TAP}`]: ['PingFangSC-Semibold'],
    [`${BUTTON} ${NAME}`]: [],
  },
  'noto-sans-hk': {
    [`${READ}`]: ['PingFangHK-Medium', 'Microsoft JhengHei', 'MicrosoftJhengHeiRegular', 'NotoSansCJKhk-Regular', 'Noto Sans CJK HK Regular', 'NotoSansCJKtc-Regular', 'Noto Sans CJK TC Regular'],
    [`${TAP}`]: ['PingFangHK-Semibold'],
    [`${BUTTON} ${NAME}`]: [],
  },
}
const FAMILY: Record<string, string> = {
  'noto-sans-sc': 'Noto Sans SC', 'noto-sans-hk': 'Noto Sans HK',
}
// 两个 sans 包在 scripts/download-cjk-fonts.mjs TARGETS 里钉的 fontsource 版本。
const FONTSOURCE_VERSION = '5.3.0'

function parseFaces(rawCss: string): Face[] {
  const css = rawCss.replace(/\/\*[\s\S]*?\*\//g, '')
  return css.split('@font-face').slice(1).map((body) => {
    const head = body.slice(0, body.indexOf('}'))
    const one = (prop: string) => {
      const hits = [...head.matchAll(new RegExp(`${prop}:\\s*([^;]+);`, 'g'))]
      return hits.length === 1 ? hits[0]![1]!.trim() : ''
    }
    const src = one('src')
    // 只认打头连续的 local()：排在 url 后面的 local() 没有机会先命中。
    const leading = src.match(/^(?:local\('[^']+'\)\s*,\s*)+/)?.[0] ?? ''
    return {
      family: one('font-family'),
      weight: one('font-weight'),
      locals: [...leading.matchAll(/local\('([^']+)'\)/g)].map(m => m[1]!),
      urls: src.slice(leading.length).split(',').map(s => s.trim().match(/^url\(["']?([^"')]+)["']?\) format\('woff2'\)$/)?.[1] ?? s.trim()),
      ranges: one('unicode-range').split(',').map((r) => {
        // 不带 U+ 的写法浏览器整条作废，那条面就变成不限范围：按 NaN 算违规。
        const m = r.trim().match(/^U\+([\da-f]+)(?:-([\da-f]+))?$/i)
        return m ? [parseInt(m[1]!, 16), parseInt(m[2] ?? m[1]!, 16)] : [NaN, NaN]
      }),
    }
  })
}

function auditSans(faces: Face[], tiers: Tiers, pkg: string): string[] {
  const bad: string[] = []
  const filesOf: Record<string, string[]> = {}
  faces.forEach((f, i) => {
    if (f.family !== `'${FAMILY[pkg]}'`) bad.push(`face#${i}: family ${f.family}`)
    const want = tiers[f.weight]
    if (!want) { bad.push(`face#${i}: unexpected tier '${f.weight}'`); return }
    if (f.locals.join() !== want.join()) bad.push(`face#${i}: local() chain of ${f.weight}`)
    const file = f.urls[1]?.match(/^\/fonts\/cjk\/([\w-]+\.woff2)$/)?.[1] ?? ''
    const jsd = `https://cdn.jsdelivr.net/npm/@fontsource-variable/${pkg}@${FONTSOURCE_VERSION}/files/${file}`
    if (f.urls.length !== 2 || !file || f.urls[0] !== jsd) bad.push(`face#${i}: url chain`)
    if (!f.ranges.every(([lo, hi]) => CJK_BLOCKS.some(([a, b]) => lo >= a && lo <= hi && hi <= b))) bad.push(`face#${i}: range leaves the CJK blocks`)
    ;(filesOf[f.weight] ??= []).push(file)
  })
  const sets = Object.keys(tiers).map(t => (filesOf[t] ?? []).sort().join())
  if (sets.some(s => !s || s !== sets[0])) bad.push('tiers do not cover the same chunks')
  return bad
}

describe('auditSans 判定函数（负控制）', () => {
  const PKG = 'noto-sans-sc'
  const T: Tiers = { '500': ['A', 'B'], '600': ['C'], '700 800': [] }
  const jsd = (f: string) => `https://cdn.jsdelivr.net/npm/@fontsource-variable/${PKG}@${FONTSOURCE_VERSION}/files/${f}.woff2`
  const chain = (f: string) => `url(${jsd(f)}) format('woff2'), url(/fonts/cjk/${f}.woff2) format('woff2')`
  const face = (weight: string, src: string, range = 'U+4e00-4e0a,U+ff01') =>
    `@font-face { font-family: 'Noto Sans SC'; font-weight: ${weight}; src: ${src}; unicode-range: ${range}; }`
  const F500 = face('500', `local('A'), local('B'), ${chain('a')}`)
  const F600 = face('600', `local('C'), ${chain('a')}`)
  const F700 = face('700 800', chain('a'))
  const audit = (...css: string[]) => auditSans(parseFaces(css.join('\n')), T, PKG)

  it('放行合规样本', () => { expect(audit(F500, F600, F700)).toEqual([]) })
  it('抓住与别档重叠的范围面', () => {
    expect(audit(F500, F600, F700, face('500 800', chain('a')))).toEqual([`face#3: unexpected tier '500 800'`])
  })
  it('抓住缺一个 local()、顺序颠倒、排在 url 之后的 local()', () => {
    expect(audit(face('500', `local('A'), ${chain('a')}`), F600, F700)).toEqual(['face#0: local() chain of 500'])
    expect(audit(face('500', `local('B'), local('A'), ${chain('a')}`), F600, F700)).toEqual(['face#0: local() chain of 500'])
    expect(audit(F500, face('600', `${chain('a')}, local('C')`), F700)).toEqual(['face#1: local() chain of 600', 'face#1: url chain'])
  })
  it('抓住挂到 Noto 档上的 local()', () => {
    expect(audit(F500, F600, face('700 800', `local('C'), ${chain('a')}`))).toEqual(['face#2: local() chain of 700 800'])
  })
  it('抓住多出的 gstatic、缺站内垫底、两段文件不同', () => {
    for (const src of [
      `url(https://fonts.gstatic.com/s/a.woff2) format('woff2'), ${chain('a')}`,
      `url(${jsd('a')}) format('woff2')`,
      `url(${jsd('b')}) format('woff2'), url(/fonts/cjk/a.woff2) format('woff2')`,
    ]) expect(audit(F500, F600, face('700 800', src))).toContain('face#2: url chain')
  })
  it('抓住西文、弯引号、表情与整条缺失的 unicode-range', () => {
    for (const range of ['U+0-ff', 'U+4e00,U+201c-201d', 'U+1f300-1f320', 'U+2000-4e00', '4e00']) {
      expect(audit(F500, F600, face('700 800', chain('a'), range))).toEqual(['face#2: range leaves the CJK blocks'])
    }
    expect(audit(F500, F600, F700.replace(/unicode-range[^;]+;/, ''))).toEqual(['face#2: range leaves the CJK blocks'])
  })
  it('抓住写错的族名', () => {
    expect(audit(F500, F600, F700.replace('Noto Sans SC', 'Noto Sans JP'))).toEqual([`face#2: family 'Noto Sans JP'`])
  })
  it('抓住某一档少一个切片或整档缺失', () => {
    expect(audit(F500, F600, F700, F500.replaceAll('/a.woff2', '/b.woff2'))).toEqual(['tiers do not cover the same chunks'])
    expect(audit(F500, F600)).toEqual(['tiers do not cover the same chunks'])
  })
  it('注释不参与判定，重复声明按缺失算', () => {
    expect(audit(F500, F600, F700.replace('src:', `/* src: local('C'); */ src:`))).toEqual([])
    expect(audit(F500, F600, F700.replace('src:', `src: local('C'); src:`))).toContain('face#2: url chain')
  })
})

describe('生成物合规（public/css/cjk）', () => {
  const files = readdirSync(CJK_DIR).filter(f => f.endsWith('.css'))
  const read = (f: string) => readFileSync(join(CJK_DIR, f), 'utf8')

  it('目录里只有登记过的 sans', () => {
    expect(files.sort()).toEqual(Object.keys(TIERS).map(p => `${p}-var.css`).sort())
  })
  for (const [pkg, tiers] of Object.entries(TIERS)) {
    it(`${pkg} 每一档合规`, () => {
      const faces = parseFaces(read(`${pkg}-var.css`))
      expect(faces.length).toBeGreaterThan(100)
      expect(auditSans(faces, tiers, pkg)).toEqual([])
    })
  }
})
