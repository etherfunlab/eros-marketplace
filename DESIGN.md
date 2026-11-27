# DESIGN.md — Eros³ 视觉宪法

> 本文件是 eros3.ai 的最高设计依据，改样式前先读；code review 以 §3 反模式表为判据，
> README 的 Design 段是它的摘要。四部：
>
> - **甲 · 宪法**：分工与通用项（token、玻璃、间距、对齐、验证、iOS chrome）。
> - **乙 · 用户端页面**：`/app/**`、`/plaza/**`、`/account/**`、login / signup、onboarding、CallOverlay。材质 Aero（§19）。
> - **丙 · 管理后台 / 商家后台**：`/panel/**`、`/merchants/**`。
> - **丁 · Landing Page**：先读甲部，再读 EtherFun Lab 官网的设计规范（landing 语言），最后读 §9
>   （eros3.ai 自己的产品决议）。
>
> token（§4）以本仓 `app/assets/css/tailwind.css` 为源；玻璃面的配方各仓自管。
> 字体、字重、字号见 `FONTS.md`（与本文件平级，动字体、字重、字号前先读它）。
> 门面（landing、`legal/`、`updates/`）的栅格见 `GRID.md`（同级）。
> **章号是锚点，不是顺序**：代码注释与另一仓都按 `§N` 引用，章可以搬部，号不重编；新章往后接号。

---

# 甲 · 宪法：分工与通用项

不止一部用得上的规则都在这里；乙 / 丙 / 丁各自只写自己那一部才有的东西。某部要改写本部的条款，
必须点名改写哪一条（如 §19 之于 §14、§11 之于三支柱）；没点名的照本部办。

## 0. 快速判据（review 时逐条打勾）

1. 页面的**地**是 aurora ground，不是纯色平铺。**Landing 除外**：它的地是 hero 照片自己的底色，
   一个主题一个平面值（§9.2）。
2. 层级由 **L0/L1/L2 表面**表达，不靠边框。
3. **列表行默认裸行**（无框无底）；L2 卡只给"物"。
4. 每页恰好**一处身份元素**：内容页 = 衬线大标题；工具页 = 分段控制（相簿 `/album` 也是工具页）。
5. 品牌色只进 **fills 和 icons**（选中态 tint 及其 25–30% 描边属 fills 语义）；阴影永远中性（禁彩色 glow）。
6. 断点只用 `sm:` / `lg:`，mobile-first；**双主题 × 三区**都验过。
7. `backdrop-filter` **只出现在有交通的面上**（§14）。边缘光学（Liquid）只是 §14 对 landing 材质的概念描述，本仓没有面挂它；乙部按 §19：一线一光。

---

## 1. 世界观：一个世界，两个时刻

Landing 建立的世界有光（aurora 粉雾）、有空气（留白）、有声音（衬线 display +
Inter 正文）、有品牌（粉+azure 活在 fills 里）。App 不另立世界：

- **白天 = 黎明**：近白地 + 粉/azure/紫晨雾（app 的地）。Landing 的地不是这个 —— 它就是
  hero 照片的底色，平面，白天粉、夜里靛蓝（§9.2）。
- **夜晚 = Midnight Aurora**：靛蓝夜空（不是紫黑），同位置的极光微光。
  暗色不是"把颜色反过来"，是同一个世界到了晚上 —— 品牌在夜里也活着。

参照系：Apple / Linear / PayPal 的克制 + aurora 的氛围。不是 neon，不是 dreamy glass。

## 2. 三支柱

### Aurora — 光（管"地"）

- 每个 app 页面的地都有光源：页面级 aurora 渐变雾，从角落径向渗入。
- 白天配方：粉 10% / azure 8% / 紫 7%；夜晚配方：粉 13% / azure 11% / 紫 12%。
- **上限**：任何一处 aurora wash 不透明度 ≤ 15%。多一分就俗。
- 光**只活在页面级背景**（L0），永远不进卡片、控件、弹层。
- 动效：18–24s 极慢漂移（`aurora-drift`）；
  `prefers-reduced-motion` 即停。
- **约会底光**：约会进行中（含结束后等结算的那一段），聊天列的页面级地上再叠一层以紫为主、粉点缀的光（`date-ground`，值在
  `--date-wash`）。只落在聊天列的根上，侧栏与列表列不变；重看过去的约会不加。每处 wash 同样 ≤ 15%；简洁模式为无，只剩约会条。

### Glass — 层（管"面"）

三级封顶，层级靠表面透明度 + 中性阴影，不靠边框：

| 级 | 名 | 谁配用 | 落地 |
|---|---|---|---|
| L0 | 地 | 页面背景 | `aurora-ground` |
| L1 | 面板 | sidebar、固定工具条 | `glass-panel`（§14 的 G1 带） |
| L2 | 卡 | 真正的"物"：角色卡、音色卡、气泡、身份卡、composer | `glass-card`（§14 的 G2） |
| L3 | 弹层 | modal / sheet / popover / 菜单 | `glass-overlay`（子页）/ `glass-menu`（功能选单），§19.2 |

- **列表行不是卡**：会话行、设置行、导航行默认裸（无边框无底），
  hover / active 才起表面。`glass-list` 已删除。
- 弹层永远比页面高一级、亮一档。

> **玻璃有两个轴，配方与判据全在 §14。** 本节只管**分级**（谁比谁高）；
> **Liquid（边缘）与 Glass（透视，要先有交通）的拆分、四档数值、五条规则**都在 §14，
> 改样式前先读那一章。
> 一句话记：**liquid 靠缘，glass 靠内容。**

### Crisp — 边（管"形"）

- 阴影只用中性 slate 系 `--shadow-*` token；**禁止彩色阴影/glow halo**。
- 品牌三色只出现在 fills、icons、文字强调；不进地、不进阴影。
- 圆角语言：卡 `rounded-3xl` / 控件胶囊 `rounded-full` / 小件 `rounded-xl`。
- 焦点：双环 —— 贴着控件一圈地色（`bg-soft`），外面一圈 `brand-secondary`，各 2px，所有设备都画。
  全站只有 base 层那一条规则（§21）。

## 3. 反模式表（review 判据）

| 感觉 | 来源 | NEVER | INSTEAD |
|---|---|---|---|
| 闷 | 纯色平铺的地；暗色=反色 | 纯色 background 铺满整页；紫黑 `#0f0d14` | 地用 aurora ground（landing 除外：地 = hero 照片底色的平面值，§9）；暗色是同一世界的夜晚 |
| 工程感 | 万物同值靠边框分割 | 用 border 表达层级；相邻表面同值 | L0/L1/L2 表面 + 中性阴影表达层级 |
| AI感 | 万物皆等距圆角描边盒；无 display 层级 | 列表行做成独立描边卡片；页面没有身份元素 | 行默认裸、hover 起面；每页一处衬线标题或分段控制 |
| 薄／廉价 | 面只贴了 background，没有光 | 一个「面」只有底色和描边就交差；拿「克制」当省略的理由 | 每个面配一线一光（§19.1） |
| 白付 GPU | `backdrop-filter` 贴在没有交通的面上 | 面是滚动区的兄弟却仍贴 blur；用 blur 当装饰 | 先看有没有内容从底下过；没有就用实色（§14 判据 ②） |
| 走样 | 同一个颜色事实写了不止一份，改一处漏一处 | 同一对 `X dark:Y` 散在调用点；`r, g, b` 三元组 token；抄 token 的字面量；`var(--token, 字面量)` 兜底 | 一个差异一个 token，淡化与混色在使用处派生（§21） |

## 4. Token 契约（双主题）

落点：`app/assets/css/tailwind.css` 的 `@theme`（白天值）+ `.theme-dark`（夜晚覆盖）。
品牌三色**双主题完全不变**。下表为设计定值；实现以 tailwind.css 为准，两处若有出入，
tailwind.css 必须回来改齐本表。

| Token | ☀️ 白天 | 🌌 夜晚 (Midnight Aurora) |
|---|---|---|
| brand-primary / secondary / accent | `#ff64ad` / `#1f9fce` / `#8b5cf6` | 同左（不变） |
| on-brand（实底品牌色上的墨） | `#faf9fd` | 同左（不变）——**不是** bg-soft，那是地 |
| bg ground | 渐变 `#fcf7fb → #faf9fd → #f5f7fd` | 渐变 `#0b1020 → #0e1428 → #101632` |
| landing-ground（landing 的地，平面） | `#fee9ec` | `#08163b` |
| aurora wash（页面级） | 粉 `rgba(255,100,173,.07)` / azure `rgba(31,159,206,.055)` / 紫 `rgba(139,92,246,.05)` | 粉 `.13` / azure `rgba(77,184,221,.11)`（提亮版颜料，仅作光） / 紫 `.12` |
| ink / ink-muted | `#1f2937` / `#6b7280`（不变） | `#eef0f6` / `#99a0b8`（冷灰蓝，替换 zinc） |
| glass-card (L2 / 乙部 Aero 面，§19) | `rgba(255,255,255,.70)` 无 blur，1px `glass-border` 线 + 顶光 | `rgba(255,196,160,.09)` 桃色暖面 |
| glass-border（Aero 的线，裸 `border-glass-border` 也走它） | `rgba(255,255,255,.70)` | `rgba(255,214,190,.16)` |
| hairline（面内的发丝线：输入框、chip、分隔线） | ink 的 10% | 同 glass-border |
| glass-panel (L1 / §14 G1) | `rgba(250,249,253,.62)` + blur22 sat180 | `rgba(9,13,27,.58)` + blur22 sat180 |
| glass-scrim (§14 G0，唯一幕) | `rgba(15,23,42,.28)` + blur8 | `rgba(3,7,18,.50)` + blur8 |
| shadow-* | 现值不变（中性 slate） | 现值结构不变（中性黑），只随新地微调 |
| 粉 tint（active/badge） | `rgba(255,100,173,.13)`，字 `#d0367f` | `rgba(255,100,173,.15)`，字 `#ffb1d3` |
| surface-inset（输入/滤镜胶囊底，新增） | `rgba(255,255,255,.55)` | `rgba(255,255,255,.04)` |
| status-waiting（状态色，新增） | `#e9a13b` | `#f0bb63` |
| unread / on-unread（角标红，新增） | `#dc2626` / `#ffffff` | 同左（不翻转） |

`status-waiting` 是**状态色**不是品牌色——只服务聊天等待指示器一族（头像呼吸环 + `typing`/`thinking`
气泡的 Sparkles 图标），不进按钮和 CTA。

**关系墨**（engine 2.8.2 的关系状态）只给三处：聊天顶栏与聊天列表的角色名、详情卡「关系」标题后的状态药丸。
不进按钮、CTA 与别的文字。`none` 与读不到状态时就是 `ink`；名字上冷战盖过状态色，详情卡的状态药丸保留本色、另出一枚冷战药丸。
药丸是本色 8% 的底上本色字。白天值在 `bg-soft`、选中行的 `pink-tint` 与药丸自己的底上都过 4.5:1（现有的 `pink-tint-ink` / `azure-tint-ink` 在粉底上只有约 3.9:1，所以另立）。

| Token | 状态 | ☀️ 白天 | 🌌 夜晚 | 简洁 |
|---|---|---|---|---|
| `rel-love` | `dating` / `fwb` / `situationship` / `engaged` | `#c02a70` | `#ffb1d3` | 同 `ink` |
| `rel-bond` | `partner` / `peer` | `#6d3fe0` | `#c9b8ff` | 同 `ink` |
| `rel-ex` | `ex` | `#7f6272` | `#b99db0` | 同 `ink` |
| `rel-cold` | 冷战（名字上盖过上面任何一支） | `#156f90` | `#7cd3f0` | 同 `ink` |

`unread` 服务**未读计数角标**（`UnreadBadge`）与**账户入口的「今天还没签到」红点**（`AppAccountCard`，
同一条「有东西等你处理」语义）两处，不再扩。红是 iOS / Android 的通知计数惯例，
用户拿它跟系统里其它 app 的角标对着看，这条惯例压过配色统一——所以这里不用品牌粉，
粉在聊天列表里已经是 active 底与亲密度胶囊，第三个粉件会糊成一片。不进按钮 / CTA，
也不当错误色（错误文案走下面的 `danger-ink`）。不做双主题翻转：白字在这个红上 4.83:1，两个主题
都够；再亮一档（`#ef4444`）白字只剩 3.76:1。

**全局绿色配方（深绿 / 青草绿）**。绿是状态色不是品牌色，全站（乙部与 /panel）只从这五个
token 取，主题值落 tailwind.css：

| Token | ☀️ 白天 | 🌌 夜晚 | 用途 |
|---|---|---|---|
| `success` | `#15803d` | `#16a34a`（`.theme-dark` 翻） | 实底：上面放白色图标与白勾（不放白字）；也给只靠自己表状态的点与标记 |
| `success-ink` | `#15803d` | `#4ade80`（`.theme-dark` 翻） | 任何面上的绿字与绿图标 |
| `success-tint` | `rgba(34,197,94,.12)` | 同左 | 徽章与按钮的底 |
| `success-line` | `rgba(34,197,94,.35)` | 同左 | 描边 |
| `grass` | `#22c55e` | 同左 | 意思另有文字说明的色块（带图例的条段、渐变尾）与 tint 底；上面不放白字、不放白 glyph（2.3:1） |

- 绿字只从 `success-ink` 来；白色图标与白勾只坐在 `success` 上，`success` 上不放白字
  （夜间值上白字只有 3.3:1，过非文字的 3:1、过不了文字的 4.5:1）；`grass` 永不载字。
- `success` 白天不提亮：它要在淡紫、粉 tint 等有色底上对底仍过 3:1（打赏回执的接受封、/panel 选中 chip 的状态点）。
- 一个点或标记如果是状态的**唯一**载体（旁边的文字只在 `sr-only`），用 `success`，不用 `grass`
  —— `grass` 在白底上 2.3:1，过不了 3:1 的非文字对比。
- 悬停档与 IconCircle 的底用 `grass` 的透明度修饰（`hover:bg-grass/20`、`bg-grass/15`、
  `hover:from-grass/18`），不另加 token。
- 调用点不写 Tailwind 调色板绿（`emerald-*` / `green-*` / `teal-*` / `lime-*`）、不写绿色 hex，
  乙部与 /panel 同样适用；调色板护栏测试守。

**全局红色配方（报错 / 删除）**。红是状态色不是品牌色（品牌粉 `#ff64ad` 不是红），全站（乙部与
/panel）只从这四个 token 取，主题值落 tailwind.css：

| Token | ☀️ 白天 | 🌌 夜晚 | 用途 |
|---|---|---|---|
| `danger` | `#dc2626` | 同左 | 实底：上面放白字、白图标；也给只靠自己表状态的点与标记 |
| `danger-ink` | `#b91c1c` | `#f87171`（`.theme-dark` 翻） | 任何面上的红字与红图标：表单错误、加载失败、超限计数 |
| `danger-tint` | `rgba(239,68,68,.10)` | 同左 | 徽章与状态底、危险操作的淡底按钮 |
| `danger-line` | `rgba(239,68,68,.35)` | 同左 | 出错输入框与描边 |

- 红字与红图标只从 `danger-ink` 来；白字 / 白图标只坐在 `danger` 上。
- 删除类实底按钮 = `bg-danger text-white hover:brightness-90`（透明度悬停会朝白面混浅，白字掉到
  ≈4.3:1，所以实底一律压暗）；淡底的悬停档用 `hover:bg-danger/20`，不另加 token。
- `refuse` 四件（§5 回执）是回执拒收专用，不并入本配方。
- 调用点不写 Tailwind 调色板红（`rose-*` / `red-*`）、不写红色 hex，乙部与 /panel 同样适用；
  值住 tailwind.css，调色板护栏测试守。

`landing-ground` 是 **landing 唯一的地**：来源 = 该主题 hero 照片（wide 图）的底角实测色，
平面铺满，不叠 aurora wash、不叠任何渐层。**token 是权威，素材向它对齐**（调色脚本
把 wide 两张的底带压到这个值；portrait 两张不调色，靠 `hero-art-fade` 融边，见 §9.4）。
换素材先取样底角，再决定要不要改 token。

新增 utilities：`aurora-ground`（L0 渐变地 + 角落 wash + 慢漂移；只管 app，landing 不用）、`glass-panel`（L1）、
`glass-overlay`（L3 / §14 的 G3，底是
`--aero-body`，无独立色 token）、`glass-menu`（§19.2 的 A3 选单：同 `glass-overlay`，底换 `--aero-body-menu`）、
`glass-scrim`（§14 的 G0，唯一幕）、
`surface-inset`（输入/滤镜胶囊底）、`pink-tint`/`pink-tint-ink`（active 态/徽章用）、
`heat-tint`/`heat-tint-ink`（聊天顶带事件贴边条的高亲密一档：粉到紫的渐变底与紫墨，只此一处用）、
`glass-band`（§14 的 G-band：聊天顶带专用的渐进模糊带，无盒无边；只用于盖在滚动区上的
overlay，聊天角色 header 自此不再是 glass-card，玻璃面整个归 tray）。
已退役：`glass-list`。

**本表的玻璃四行由玻璃护栏测试守**（钉数值、钉「一个 token 只声明
一次」、钉交通白名单）。数值要改，改本表 + tailwind.css + 那个测试，三处同一次 PR 里改齐。

## 8. 三区双主题验证

每个改动页面在 **mobile (<640) / sm (640–1023) / lg (≥1024)** × **☀️/🌌** 共六格里
过一遍才算完。附加检查：
- `<html>` theme-dark 单一写者（`useHtmlThemeScope` claim-stack）不被绕过；
- iOS 26 白边：html/body 背景真实值 + theme-color meta 同步（既有插件）；
- 手机页 chrome 配色走 §10 双配方：长内容页=配方 A（document 滚真透），
  一屏/短页=配方 B（固定壳双源填色 + 禁硬拉）；
- `prefers-reduced-motion` 下 aurora 静止。

## 10. iOS26 玻璃与系统 chrome 配色：双配方标准（终案勿再实验）

> 本章管的是**真机 Safari 怎么给系统带取色**（浏览器行为），不是玻璃的美学配方 ——
> 后者在 §14。两章互不覆盖：§14 决定一个面长什么样，§10 决定这个面别把状态栏染歪。

机制全部为真机取证实锤，不要用直觉或通用经验重新摸索：

- **带（状态栏/底部胶囊）里永远只渲染平色**：渐变图、`background-attachment:fixed`、
  html/body 上的 background-image 全部进不去（真机证死）。
- **flow（document 滚）页**：带色唯一来源 = **body 的 `background-color`**（顶底同源）；
  真像素合成只在**实际滚动**时发生。⇒ 一个平色配渐变两端 = 短页在 flow 模式下无解。
- **固定壳（h-dvh）页**：带色**双源**——顶带采 html/body 根色、底部胶囊采**壳的
  `background-color`**（WebKit 301756）。两个源正好钉住渐变两端，零取色 hack。
- document 硬拉（rubber-band）露出的也是 body 平色，贴带光斑的渐变顶必现边界；
  iOS16+ 可用 root `overscroll-behavior-y: none` 整个禁掉。

**配方 A — 长内容/可滚页**（/plaza 三页;内容确定高于视口）：

1. 壳根 `min-h-dvh overflow-clip`——**clip 勿改 hidden**（hidden 使壳变
   scroll container、杀 sticky；clip 只裁 `aurora-ground::before` 的 16px 逃逸）。
2. 页面级 chrome（header / tabs）`sticky top-0`，勿 absolute/fixed 悬浮层。
3. `aurora-ground` 放在壳根上（L0 唯一光源，§2）。
   滚动时真像素透出玻璃;载体：plaza 的 layout（lg 桌面 h-dvh 内滚是显式例外）、
   `AppShell` 的 `flow` prop。
4. **Landing** 走配方 A，但地不是 `aurora-ground`：壳根 `bg-landing-ground`，body 色源 =
   `html.landing, body.landing { background-color: var(--color-landing-ground) }`（§9.2）。

**配方 B — 一屏/短页**（/app/onboarding;内容可能短于视口的页面一律用它）：

1. 固定壳 `h-dvh overflow-hidden` + 内滚 main（经典 AppShell,勿用 flow）。
2. `aurora-ground` 放在壳根;壳 `background-color` 显式 `var(--color-ground-to)`
   （底部胶囊源 = 渐变尾;经 `transparent` prop 让壳不再带 bg-bg-soft,避免双
   bg-\* utility 打架——见 onboarding 用法）。
3. html/body 维持 bg-soft **不动**（顶带源;dark `#0b1020 ≡ ground-from` 精确相等,
   light Δ(`#faf9fd`/`#fcf7fb`) 不可感知）。
4. 页面级 `useHead` 给 html+body 加 `overscroll-y-none`（禁硬拉,防 body 平色露出）。

**新页面选型**：内容浏览页 → document 滚动（能透出）；工作台 / 聊天 / 内滚壳 → app-shell
（不透,by design,勿去「治」）。**iOS 26 Safari 的 UA 冻结在 `OS 18_7`,判版本不可用。**

**App 壳例外**：/chat 等内滚布局维持现状,接受胶囊平色（决策在案）。
主题存 localStorage ⇒ SSR 首帧恒 light:深色一屏页(如 onboarding)进
`routeRules ssr:false` 名单防闪白（login/signup 同款先例）。

## 13. 小字并列：对中线，不对基线

一行里出现两种字号时，**浏览器默认的基线对齐会让小字看起来偏下**。基线是字脚的位置，
不是视觉重心：大字的重心在基线上方约半个 cap-height，小字只有它自己的半个 —— 两者踩同一条
基线，小字的重心就低了这个差。字号差越大越明显，而且**只有小字方吃亏**，所以读起来像
「小字掉下去了」，不像「两者错开」。

**判据：小字与大字并列时，对齐的是视觉中线，不是基线。**

- 落点：数字槽里的缩排数字、单位后缀（`%` / `pt` / `min`）、角标与计数、名字后的
  年龄/性别 chip、按钮里比标签小的补充说明、图标与文字并排。
- **做法一（承重）**：容器改 flex，`display: inline-flex; align-items: center`，
  小字自成一个 flex item。交叉轴居中对齐的是**盒**不是基线，这正是要的。
- **做法二（补齐最后一点）**：小字加
  `text-box: trim-both text` —— 把行距裁掉、行盒收到字体的 ascent/descent，
  「盒的中线」随之贴住「墨的中线」。**edge 只准用 `text`，不用 `cap alphabetic`**：
  cap/基线是拉丁量带，汉字的墨画到 em 框顶、伸到基线以下，裁到那条带上，
  truncate（`overflow: hidden`）会把带外的墨切掉，Safari 的实现更是直接裁墨 ——
  症状是 CJK 字上下缺笔画。不支持的浏览器退回做法一，仍比基线对齐好一半。
- **图标同理**：SVG 给 `display: block` 去掉行内基线间隙，交给 flex 居中。
- **不改用 `items-baseline`**：同一行里带 `truncate`（`overflow: hidden`）的 inline-block 以底边
  当基线，整行会被拽偏。

**不许用 `position: relative; top: -1px` 之类的手工微调。** 那个数字是按当前字号、当前
字体量出来的：字号一改就散，换个 locale 的字面也散，而且每个调用点各调各的，永远收敛不了。
偏移量本身与字体度量有关 —— 这正是它不该被写成常量的理由。

反过来同样成立：**不要为了对齐把小字放大。** 字号差本身是层级信息（`FONTS.md` §2），
对齐问题该由对齐解决。

### 13.1 review 判据

1. 同一行两种字号，容器不是 flex 居中 → 红。
2. 出现 `top: ±Npx` / `margin-top: ±Npx` 只为了把某个字挪一挪 → 红。
3. 定宽数字槽：槽与数字必须分两层。`ch` 是**元素自身字号**的度量，
   在同一个元素上既定 `width: Nch` 又缩 `font-size`，槽会跟着缩，定宽当场失效。

## 14. Liquid Glass：两个轴

本章是 landing 材质的概念描述；本仓当前没有任何面挂 Liquid（§14.5）。
乙部材质是 Aero（§19），本章只有 §14.2 ② 与 §14.6 在乙部生效。

「Liquid Glass」是两个词，指两件**互相独立**的事。把它们混成一条规则会推出错结论
（「这个面底下没内容，所以不该有玻璃」——错的：那只否掉 glass，不否掉 liquid）。

### 14.1 三个名词

**交通（traffic）** —— 内容**真的从一个面底下经过**。判据不是「这个面透不透明」，而是
**它在 DOM 里是覆在滚动区上面，还是滚动区的兄弟**。兄弟 ⇒ 内容被推到它下方、永远不相交
⇒ 没有交通。

**Glass（透）＝ 关系属性，靠内容。** `backdrop-filter` 采样背后**真实的像素**。它需要一个
「背后」，而且那个背后得有变化。**没有交通时它采到的是静止的地，输出 ≈ 那张地本身，等于不透明**
—— 只剩 GPU 账单。

> **`blur` 与 `saturate` 要分开算，这是判据 ② 的适用边界。**
> `blur` 要背后有**变化**才有输出：糊一张平滑渐变，出来还是那张渐变 ⇒ 无交通面上是纯成本。
> `saturate` 只要背后有**颜色**：aurora 地就够，它把粉与紫提进面里，是「液」的颜色生命来源。
> ⇒ **判据 ② 管的是 `blur`，不管 `saturate`。** 一个无交通的面可以（也应该）只吃 saturate。

**Liquid（缘）＝ 自身属性，靠边缘。** 光穿过一块**有厚度的透明板**时在它边缘发生的事，四件：

1. **镜缘** —— 上缘提亮、右缘染 azure、下缘染粉，模拟玻璃截面把光掰弯
2. **内高光** —— 顶缘 1–1.6px 白线（现有 `--shadow-*` 里已含）
3. **面体积** —— 斜向明暗，让它是一块板不是一张纸
4. **底缘回弹** —— 光穿过板子后在下缘弹出的一线粉，**「液」的颜色生命在这里**

**它在纯色底上照样成立，完全不需要交通。**

### 14.2 两条判据

1. **Liquid 不看交通** —— 它是板子自身的属性，与背后有什么无关。本仓没有面挂它（§14.5），
   这一条不构成要求。
2. **Glass 要先有交通才给** —— 没有交通就不许贴 `backdrop-filter`。**「克制」指的就是这一条。**

### 14.3 谁拿哪一半

| 面 | 有交通 | Liquid | Glass |
|---|---|---|---|
| 无交通卡（现无人用：etherfun.xyz 的卡已改 Aero，eros3.ai 不用卡） | 结构上不可能有 | ✅ 全给 | ❌ 明确不要 |
| App 卡（角色卡/音色卡/气泡） | 没有 | ✅ 全给 | △ 可撤 |
| App chrome（状态栏/tab/composer） | 聊天顶带已挣到（overlay，消息从底下过）；其余要改分层 | ✅ | ✅ |
| 弹层（modal/sheet/popover/菜单） | 有（背后是页面） | ✅ | ✅ |
| `/panel` | — | ❌ | ❌（§11，实色卡面，有测试守） |

### 14.4 四层材质（这是 glass 那一半）

| 档 | 用在哪 | ☀️ 白天 | 🌌 夜晚 | blur | saturate |
|---|---|---|---|---|---|
| **G1 带** | 状态栏、tab 条、composer、sticky 页头 | `rgba(250,249,253,.62)` | `rgba(9,13,27,.58)` | 22px | 180% |
| **G2 卡** | 角色卡、音色卡、气泡、tile | `rgba(255,255,255,.72)` | `rgba(255,255,255,.07)` | 12px | 140% |
| **G3 弹层** | modal、sheet、popover、菜单 | `rgba(255,255,255,.82)` | `rgba(19,25,48,.86)` | 28px | 180% |
| **G0 幕** | **唯一**幕布配方 | `rgba(15,23,42,.28)` | `rgba(3,7,18,.50)` | 8px | — |
| **G-band 渐进带** | 聊天顶带（唯一） | `rgba(251,250,253,.6→透明)` tint 渐变 | `rgba(23,17,40,.62→透明)` tint 渐变 | 16px + 裙边 8/3 | 150% |

- G1 白天值不是新发明的：`.62 / 22px` 就是 landing nav 胶囊本来的数，只补了它缺的 saturate。
  **基准落在表里，不落在口号里。**
- **`blur` / `saturate` 两列只有确认有交通的面才配**（判据 ②）。没有交通就留空、用实色。
- 双主题差异靠 token 翻转自动达成，**不许用条件 class 去分白天夜晚**。
- 具名例外只有「全屏看片」这一类：`ImageViewer` 的影院幕 `black/90`（含其相册总览模式 —— 网格仍画在
  同一张幕上，不是弹层），与全屏竖滑 `VideoFeed`（`/album` 与看图器的视频筛选共用；纯黑底；首帧解出后
  当前那支的源图封面铺满、模糊压暗，垫在视频留边处）。它们不是弹层，是全屏看图看片；
  面上的圆钮沿用 `.iv-btn` 那一套白色玻璃配方（scoped CSS，不用 `backdrop-blur-*` utility）。
- **G-band 无盒无边，且 blur 上禁 mask**：渐变 alpha mask × backdrop-filter 在宽度 ≳1000px
  时会被解析到错误的合成几何（Blink 实测阈值在 950–1000 之间，blur 覆盖被压成顶部一条）——
  桌面「没有透底」的根因就是它。渐进因此拆成两件事：`::before` = 素 blur 板（无 mask、
  内容区满强度、硬下缘，自带 1% 白底防 WebKit 把无 paint 层优化掉）；`::after` = tint 渐变
  （background 自带 alpha 坡，天然任意宽度安全）拉出 28px 裙边。**blur 的硬下缘是有意留着
  的**：它坐在 tint 的渐隐段里，读作一条边；不要为它补模糊坡 —— 补出来的是第二条带，不是坡。
  children 直接坐在带上。
  只配「盖在滚动区上的 overlay」——没有交通它就是判据 ② 的反面教材。

### 14.5 Liquid 那一半：`glass-rim`

`glass-rim` 不在任何活 CSS 里（两仓都没有）；本仓没有面挂它，`glass-ember`（橙红回弹变体）
与 `--ember-bounce` token 同样不在。定义：**不设 background**，只加边缘光学 —— inset 镜缘
四边、`::before` 左上白洗（面体积）、`::after` 下缘 radial 回弹，四档共用。

- **两个伪元素必须 `z-index: -1`，宿主必须 `isolation: isolate`**（与 `aurora-ground` 同一配对）。
  绝对定位的伪元素在 `z-index: 0` 会落进「定位后代」层、**画在宿主正文之上** ——
  那道 55% 白洗直接盖住标题。`-1` 才是「在玻璃底色之上、在文字之下」。
  **调用点不该需要给内容补 `relative z-1`；需要了就是这条坏了，回 utility 里修，别在调用点打补丁。**
- 宿主**不能已经占用 `::before` / `::after`**。贴之前先查（例：`ChatCharacterHeader` 有
  `.waiting-ring`，`aurora-ground` 自己就用了 `::before`）。

### 14.6 五条规则

- **玻璃不叠玻璃。** 半透明面压在半透明面上可读性会塌。**弹层里再开弹层，父层当场降为不透明。**
  嵌套弹层有**两个**陷阱，都要处理，缺一个就上线：
  1. **布局**：玻璃面会成为 fixed 后代的**包含块**，子弹层的 `fixed inset-0` 会被父面裁掉
     （只在桌面、只在视觉上，DOM 看不出）⇒ 子弹层必须 `Teleport to="body"`。
  2. **事件通路**：reka 的 modal Dialog 会在 `<body>` 上挂 `pointer-events: none`，
     只把 `auto` 还给**它自己的** scrim 与 panel。手写的子弹层 teleport 进同一个 body
     就继承了 `none` ⇒ **整个子弹层连同它的每一个按钮都是死的**，而 DOM 里没有任何异常。
     ⇒ 手写子弹层必须显式 `pointer-events-auto`（该属性会继承，盖住整棵子树）。
     子弹层本身是 reka Dialog 的话由 reka 自己发放，不用补。
  **这两条都只能靠实测发现**（`elementFromPoint` / 真机点击）——看代码、看 DOM 都看不出来。
- **玻璃上的字加一档字重**（`FONTS.md` §1 四档不变，落在玻璃上向上取一档），
  且 **12px 及以下的小字不许在玻璃面上用 `ink-muted`** —— 改用 `text-ink`。
  **不许靠加字号解决**：对比问题用对比解决，字号是层级信息（§13 / `FONTS.md` §2），
  而且 `text-[13px]` 这种任意值会从 `text-xs`/`text-sm` 的档里漂出去。
  颜色仍然只进实色层。
- **分割线跟着滚动出现。** G1 的底边 hairline 不常驻，内容真的滚到它底下才出现。
  这与 §2「层级不靠边框」不冲突：**面内部的行分割线可以有，每张卡都描边仍然禁止。**
- **弹层用 materialize，不用淡入。** blur + scale + opacity 一起动，进 360ms / 出 240ms
  走同一条路径，`transform-origin` 锚在触发它的元素上。**必须用 transition 不用 keyframes**
  —— 飞行中再次触发要能反向。
  ⚠ **实现注记（reka-ui 的坑，实锤）**：reka 的 Presence **只监听 `animationstart` /
  `animationend`，完全不认 transition**（`dist/Presence/usePresence.js` 里没有任何
  transition 事件）。所以交给 reka 自己管挂载时，**transition 的退场根本不会发生**：
  `open` 一翻节点当场卸载，没有东西可过渡。做法是 `force-mount` 给 Portal/Overlay/Content
  ＋ Vue `<Transition appear>` ＋ `v-if`。**唯一实现是 `AppGlassModal`，别在别处重新踩。**
  （玻璃护栏测试钉了一个负控制：哪天 reka 支持 transition 了它会红，那时更新本条。）
- **用户端的遮罩弹层只有 `AppGlassModal` 一个壳**：底部弹层到卡片的断点是 `sm`，宽度只有它的三档。
  具名例外：全屏看片面（`ImageViewer` / `VideoFeed`）、侧抽屉（`MobileDrawer`）、手机选项弹层
  （`OptionSheet`）、页脚二维码灯箱，以及聊天面自己的两块贴底面板 —— `/demo` 的换角色
  （`CompanionSwitchSheet`）与只盖住聊天栏的角色详情（`CharacterDetailsSheet`）。
- **三个 media query 是地板，不是加分项。** `prefers-reduced-transparency` → 所有玻璃塌成实色；
  `prefers-contrast: more` → 补显式描边；`prefers-reduced-motion` → 只交叉淡化不位移。

### 14.7 review 判据

1. 某个面贴了 `backdrop-filter`，但它是滚动区的**兄弟**而不是覆在其上 → 红（判据 ②，白付 GPU）。
   玻璃护栏测试用「交通白名单 + 计数」守，扩名单要写清理由。
2. 出现表外的 blur 档（`backdrop-blur-sm/md/xl/2xl` 等裸 utility）或第二种幕布配方 → 红。
   幕布只有 G0 一种，全屏看片面（`ImageViewer` / `VideoFeed`）是具名例外。
3. 弹层套弹层而父层仍是半透明，或子弹层没有 `Teleport to="body"` → 红。
4. 用条件 class 去分白天/夜晚的玻璃配方 → 红。双主题差异只走 token 翻转。
5. 玻璃面上出现 **12px 及以下**的 `ink-muted` 小字 → 红（含 `text-xs`）。改 `text-ink`，
   **不许改字号**。
6. 弹层里再开弹层，子层没有 `pointer-events-auto` → 红。见 §14.6 的事件通路条款。

## 15. 间距格制：一格起步，导航件左右等宽

**1 格 = 12px**（聊天顶带的左右边距就是 1 格；`gap-3` / `ms-3` 落格）。适用于「一行多件」
的 chrome 行（顶带、工具头、列表行的控件簇），正文与卡片内距不归它管。

- **一行之内 1 格起步。** 不为「分簇」额外加宽 —— 层级由尺寸与色彩表达，不由间距表达。
  要收得更紧（同一件事的两个符号）才降到 0.5 格。
- **行首 / 行尾的导航件左右视觉间距相等**（各 1 格）：屏边距 = 它与相邻元素的间距。
  一边 12、一边 18 的按钮会被读成「偏了」，那不是层级，是失误。
- **挂环元素以环外缘起算。** 头像挂环（双色环 / 等待环）时，环是头像的一部分：相邻间距
  从**环外缘**量起，布局盒距要把出血折进去（环出血 6px → 1 格盒距 = 12 + 6 = 18px）。
  按头像盒子算 gap 就是「名字贴环」那次翻车的根因。
- **触区与视觉分离。**「不好按」修在触区（手机 ≥44px，可用 `::before` 外扩补足），
  视觉尺寸只服从层级，不为触区膨胀。

首个实例：聊天顶带（§5）。汉堡 → 环外缘 1 格（`me-4.5` = 18px 盒距），环外缘 → 名字 1 格，
名字区 → 水滴 1 格，水滴 ↔ 火焰 0.5 格，火焰 → 通话 1 格 —— 屏边距同样 1 格，汉堡两边等宽。

## 16. 对齐：同行进同盒，对墨不对盒

适用于一切「一块面上摆几行东西」的件：卡片（角色卡 / 音色卡 / tile）、弹层与 sheet 的头部、
列表行。§13 管的是一行里两种字号怎么对；本章管的是**行与行、行与角落**怎么对。

### 16.1 同一行的东西必须进同一个盒

要「在同一行」的成对元素 —— 名字与角标、价格与 CTA、弹层标题与关闭钮、列表行的名字与时间 ——
写进**同一个 flex 行**（`flex items-center justify-between`），由行自己对齐。

- **禁止一个在流里、另一个 `absolute top-N right-N` 钉在角落。** 两套坐标系永远对不齐：
  行的中线随字号 / 行高走，角落的常数不跟；而且被钉的那个还要靠 `pr-N` 在流里的元素上留白
  防重叠 —— 那是第三个要手工维护的常数。角落不是一个「位」，行才是。
- **截断由 flex 算，不由留白常数算**：会长的那个 `min-w-0 flex-1 truncate`，定宽的那个
  `shrink-0`；不写 `pr-N` 给角标腾地方。
- **不同行的元素不许靠偏移「量」到同一条中线上。** 左列 `h-7 pb-1`、右列 `h-8 mb-2.5`
  这种「算出来两边中线相等」的写法是 §13.1 判 2 的变体：任何一边改字号、改内距，另一边不知道。
  要同线就进同盒。
- **行尾的按钮进它那一行，不做整列的兄弟。** CTA 与文字列并排成兄弟时它占满卡高，
  上面每一行的宽度都被它吃掉 —— 名字在明明有空位的卡上被截断、标签被挤到第二行剪掉，
  症状看起来像别的 bug。CTA 是底行的右端，卡片上只有列，没有第二根柱子。
- **独立成行的元素，上下留白同值。** 弹层里的简介行这类整行元素，与上一行、下一行的间距
  用同一个 gap；不要一边靠容器的 gap、另一边再叠一个 `mt-N` —— 上 12 下 20 读作「这行没放正」。
- 例外只有**压在图片上的**覆盖件（相册关闭钮、图上角标、头像角上的性别年龄 chip）：
  它们对齐的对象是图的边，不是面上的某一行，`absolute` 正确；tint 药丸压在照片上要垫一层
  `bg-bg-soft/85`，不然 14% 的底在图上站不住。

### 16.2 左对齐对的是墨线，不是盒边

读者看到的是字，不是盒。列里的裸文字（名字、价格）墨线就在盒边；**带底的药丸**
（`GenderAgeChip` / `AppBadge`）盒边与墨线之间隔着它的横向内距 —— 盒边对齐了，墨线就差一个内距，
读作「标签缩进去了」。两种做法，**一张面上只准选一种**：

- **药丸出血（默认）**：药丸行向 gutter 出血一个横向内距（行盒 `-ms-*` = 药丸 `px-*`），
  与挂标点同理 —— 底色挂在留白里，字回到墨线上。前提是**同一列里所有药丸的横向内距同值**，
  否则只有第一颗能挂齐。
- **文字缩到药丸墨线**：列内裸文字统一加一个等于药丸内距的起始内距。适合 gutter 已经很窄、
  出血会贴到相邻元素的面。

垂直方向同理：药丸与裸文字并列时按 §13 对中线。

### 16.3 字高：成对文字同字号同行高，再把行盒裁到墨高

盒对齐了，字还可以不齐：两段字各自居中在等高的盒里，只要字号差 0.5px 或行高差一档，
半行距的舍入方向就可能相反，墨线错开 1–2px。判据仍是 §13 的「对中线」，做法两层：

- **同一行成对的文字**（价格 ↔ CTA 标签）：**同字号、同行高**（`leading-none`），各自在等高的盒里
  居中 —— 墨线重合由构造保证，不依赖任何字体度量。
- **与几何件同盒对中线的文字**（名字对徽章、价格与 CTA 标签对按钮框、标题对关闭钮 / 旗帜）：
  加 `ink-trim`（`text-box: trim-both text`），裁掉行距、行盒收到 ascent/descent，
  墨中线贴住盒中线。不支持的浏览器退回 flex 居中：字对字仍重合，只是整体比盒中线高约 1px。
  **edge 禁用 `cap alphabetic`**（§13 做法二同款陷阱）：那是拉丁量带，CJK 墨在带外，
  碰上 truncate 或 Safari 就整行缺笔画。

### 16.4 review 判据

1. 面上出现 `absolute top-N right-N` 的角标 / 关闭钮，而它旁边有一行流内元素本该与它同线 → 红。
2. 流内元素为角落件写了 `pr-N` / `pe-N` 留白 → 红（16.1 截断条款）。
3. 两个不同容器里的元素靠 `h-N` + `pb-N` / `mb-N` 凑同一条中线 → 红。
4. 药丸列与裸文字列盒边齐、墨线不齐，且没有出血或缩进处理 → 红。
5. 同一列里药丸横向内距不同值 → 红（出血只能挂齐一颗）。
6. 同一行成对的文字字号或行高不同 → 红（16.3）。
7. 独立成行的元素上下留白不等 → 红（16.1）。

## 18. 子页抬头：不加「大标题 + 小标题」

适用乙部（用户端）与丙部（后台）的子页面 —— 从导航进来的二级页（`/account/*`、`/plaza/*`、
`/panel/*`、`/merchants/*` 等）。

- 新子页不再在页顶放「页级大标题 + 其下一行说明 / 计数 / 副标」的抬头组合。页名由导航承载
  （桌面侧栏当前项、手机顶栏标题或路径 crumb），内容从第一行就开始。这时导航的当前项就是这一页的
  身份元素 —— 对 §0 第 4 条与 §6「每页恰好一处身份元素」的乙 / 丙部补充：子页的那一处可以在导航里。
- 「小标题」指页级的说明 / 计数 / 副标行。§17 的分区标题行 + 可选说明说的是一个分区，不是整页，
  不在此列，哪怕它正好在页顶。
- 乙部与 `/merchants/**` 要标题就只留标题一行，按 §6 / §11.4 的配方，不配说明行；说明进空态、
  tooltip 或分区标题（§17）。`/panel/**` 已无页内抬头：页名全交给导航，计数按 §11.1 落在表格下方。
- 乙部与 `/merchants/**` 现有的抬头保留，碰到那一页时顺手修掉，不专门开 PR。
- 具名例外：`/updates/announcements` 与 `/updates/changelog` 保留页内标题一行，左对齐衬线，不配说明行 ——
  默认 layout 的手机顶栏只有字标，不承载页名。栅格见 `GRID.md`，主题见 §9.5。
- review 判据：子页顶部是不是「一行大字 + 一行小字」？是 → 去掉小字，或整条交给导航。

## 21. 一个差异一个 token，一段配方一处

样式的事实只写一处，住在 `tailwind.css`。部件的那一半（一类部件一份实现）在 `AGENTS.md`「Web 平台口径」。

- **日夜差异出现在不止一处调用点，就是缺 token。** 补进 `tailwind.css` 的各主题块；同一对
  `X dark:Y` 不在调用点重复写，也不在 `ink/N` 旁再写同 alpha 的 `dark:white/N`（ink 自己会翻）。
- **淡化与混色在使用处从 token 派生**（`color-mix()` 或 `/N`）。不设 `r, g, b` 三元组 token，
  不抄 token 的字面量，不写 `var(--token, 字面量)` 兜底。
- **缓动曲线是 `--ease-*` token**，组件里不出现 `cubic-bezier()` 字面量。
- **弹层与底部弹层的进出场只有一份配方**（§14.6），组件不自带 `@keyframes`。
- **会动的位移、缩放、旋转（过渡与动画）只在 `prefers-reduced-motion: no-preference` 里启用**，
  默认态是静止或交叉淡化 —— §14.6 的地板对全站动效都算数，不止弹层。静态定位用的 transform 不在此列。
- **两个组件都要用的 CSS 配方进 `tailwind.css`**，SFC 的 `<style>` 只放本组件独有的。
- **每个路由视图恰好一个 `<main>`、一个 `<h1>`**（可以 sr-only）；壳挂在 layout 里时不再出自己的
  `<main>`。§18 管的是看得见的抬头，这里管的是文档结构。
- **截断只用 CSS，全文留在 DOM**；截断的文字要有键盘和触屏都够得着的揭示手段，只有 `title` 不算。
- **焦点环只来自 base 层的一条规则**（长相见 §2），控件不写 `focus-visible:ring-*` / `focus:ring-*`。
  会被容器裁掉的用 `focus-inset`，由外壳代画的外壳用 `focus-host`、里面的控件用 `focus-bare`，
  外壳里另有元素替它画环时那个元素用 `focus-proxy`；
  不是控件的聚焦目标（弹层容器、换步骤聚焦的标题）藏轮廓用 `outline-hidden`，不用 `outline-none`。
- **共享按钮的按下反馈是 `press`**（缩到 96%）；列表行与卡片不用它。
- **聊天输入框随内容增高用 `field-grow`**，到上限后在框内滚；别的多行输入框不用它。
- **用户偏好媒体（`prefers-contrast`、`forced-colors`、`prefers-reduced-transparency`）各在
  `tailwind.css` 有一个块**，在块里改 token；组件里不写 `contrast-more:` / `forced-colors:` 类。
- **标题的折行均衡来自 base 层的一条规则**，调用点不写 `text-balance`；landing hero 的标题冻结（§9），
  自己退出。
- **长文正文里的链接用 `pink-tint-ink`**，品牌粉不当正文字色 —— 白天它对底色不到 3:1。
- **画了拖拽把手的弹层就要能拖**；不能拖的不画。
- **滚动条的颜色在 `tailwind.css` 声明一次**（透明轨道、`ink-muted` 滑块），组件不写
  `scrollbar-color`。
- **共享元素过渡的 `::view-transition-*` 规则住在 `tailwind.css`**；同一时刻一个名字只挂在一个元素上。
- review 判据：这次改动有没有让同一个值或同一段配方多出一份？有 → 红。

## 24. 定稿到开工

新设计的 UI，稿子定稿之后、写代码之前，用 `frontend-design` skill 把 spec 过一遍，按它的意见改完 spec 再开工。
稿子定的是版式，这一遍收的是字、间距与细节里的模板味。只改已有界面的一两处不算新设计。

---

# 乙 · 用户端页面

适用：`/app/**`、`/plaza/**`、`/account/**`、login / signup、onboarding、CallOverlay。
只吃 token 不精造：`/demo`、legal、`updates/*`（栅格见 `GRID.md`，抬头与主题见 §18、§9.5）。

**材质是 Aero（§19），不是 Liquid Glass。** 甲部 §2 Glass 支柱与 §14 的 Liquid 部分在乙部不生效；
§4 / §5 / §7 里仍写着的 `glass-*` 落点是改造前的现状，改造计划另立 spec。

## 5. 表面层级细则

- **谁在 L1**：AppSidebar、AppMobileTopBar、plaza/voices 固定工具头、友谊商店详情页与购物车贴底的底栏（`ShopBottomBar`）。
  （ChatListPane 列表列**不是** L1 —— 它躺在 L0 地上，层级由行的 active 态表达。）
  AppMobileTopBar 的中间有两种形态：「字标 / 页名」，或常驻搜索框（页面注册时指定，如 `/shop` 的商店页签）——
  与展开搜索行同一只 inset 胶囊，占满中间一列；它在时没有放大镜键，也不进展开搜索行。
- **谁在 L2**：PersonaTile 系卡片、VoiceLibraryCard、友谊商店的商品卡与订单卡（`/shop`）、消息气泡（AI 侧）、ChatComposer、
  账户身份卡、登录卡、onboarding 卡、**聊天顶带上的汉堡钮**（↓）。
- **谁在 L3**：所有 modal / sheet / popover / 菜单。
- **聊天区分栏**：ChatListPane 列表列从 `sm` 起出现；<640 列表页铺满、会话全屏。单聊与群聊都在这一列。
  640–1023：列宽 280px + 左侧 safe-area，列头一行 ☰ + 搜索框 + 「+」，聊天区路由不挂手机顶栏、
  没有 FAB，会话的右侧内距让开 `safe-area-inset-right`；≥1024：列宽 320px，☰ 交给 sidebar，「+」留在列头。
  列头下是分段「消息｜群聊｜通话」：按内容分宽、不带图标，群聊段的未读数跟在标签后。
  「+」与 <640 的 FAB 跟着当前段走：群聊段 = 新建群聊，其余两段 = 新的聊天。
- **聊天页顶部 = 一条 G-band overlay tray + 扁平 header**：tray absolute 盖在全高滚动区上，
  消息从底下经过，`glass-band`（§14.4）承担全部玻璃面；角色 header
  无盒直接坐在带上，汉堡钮保留 L2 玻璃圆钮（`sm:hidden`）—— <640 时 /app 藏掉全局导航后它是
  唯一导航锚点，要有按钮的份量；≥640 时导航锚点在左侧列表列的列头。
  **几何两档**：手机 —— tray 是唯一导航锚点 + 拇指主战场，按 iOS 导航栏份量给（头像 48、
  名字 16、汉堡视觉 42/触区 48、通话触区 44、水火标 26）；桌面 —— 有侧栏与指针精度，
  收紧凑行（40 / 15 / — / 40 / 24）。`--chat-top-inset` 由 RO 实测 tray 边框盒、再加 tray 的上内距
  写入（首条消息离带下缘留一段与带上内距同宽的空），状态行与事件贴边条让 tray 变高时首条消息照样让开；
  根上的手机 88 / 桌面 72 只兜首帧，恰是两者都没有时的实测值。
  **名字随关系状态变色**（§4 的关系墨）：顶带不为关系状态加任何字，状态只进名字区的读屏标签；
  等待回复时名字照旧退成 `ink-muted`。聊天列表的名字同一套颜色。
  汉堡视觉 42 是刻意退头像半级：两个同尺寸圆并排会互相抢。水火标是只读仪表，
  尺寸要大到不像可点的东西 —— 20px 的小图标天然读作按钮。间距走 §15 格制。
- **聊天页底部 = 同构的零材质 overlay**：包输入框那层也是 absolute 盖在滚动区上，消息从
  胶囊底下经过。**壳自己不带任何面**（无 backdrop-filter、无 tint、无底色），玻璃全在
  `ChatComposer` 的胶囊上 —— 穿过之后胶囊的 blur 才第一次有交通（§14.2 判据 ②）。
  高度不是常数（多行输入、待发图、locked 横幅、配额提示、升级 CTA 都会改它），由 RO 量
  **边框盒**写进 `--chat-bottom-inset`；`contentRect` 不含 padding，用它会漏掉安全区那段。
  顶带的 `--chat-top-inset` 同样实测（见上一条），只多加 tray 的上内距 —— 两个 inset 不必对称。
  与早先那条被否掉的平带不同点只有一个：**交通**。当年 tray 是滚动区的兄弟、blur 是
  假的（§14.2 判据 ②）；现在 tray 是 overlay、blur 是真的。带的对错从来不在形状，在交通。
- **桌面侧栏（展开 256）底部账户区 = 与顶栏对称的底栏**：高 64、上缘一条线（与顶栏
  `border-b border-ink/10` 同色）、左右内距 20（`px-5`，与顶栏同）。头像左缘对齐顶栏字标、
  充值键右缘对齐收起键；卡内：头像 36、名字与点数两行、箭头 16、充值键 36；链接的 hover 底靠
  `px-2 -ms-2` 出血回内距里，字与头像回到 20 这条线（§16.2 同理）。收起窄条（72）不做底栏。
- **手机 app 抽屉（240）= 一条左线 16、44 节奏**：头 56、内容左右 16（字标左缘在 16）。
  导航上下留白 4；主项每行 44、行间 0，图标 18 左缘在 16、图标到文字 12（文字列在 46）；
  最近对话 / 「展开」/ 「新的聊天」每行 44、行间 0，头像 / 箭头 / 加号圆的左缘对齐文字列 46。
  账户区是高 56 的底栏，上缘一条线（`border-ink/5`）、左右 16，卡内尺寸与 hover 底出血同桌面侧栏；
  页脚高 40、左 16。壳（头、导航槽、账户区、页脚）由 `MobileDrawer` 承载，首页营销抽屉
  共用同一壳，只有导航项样式各自写。字见 `FONTS.md` §3 门面条。
- **谁是裸行**：会话列表行、通话纪录行、账户功能行（語言/主題偏好/連結帳戶/額度）、
  sidebar 导航与 roster 行。active 态 = 粉 tint 或 L2 表面 + shadow，二选一。
- **气泡**：用户侧保留粉→azure 渐变（landing 同款）；AI 侧 = L2 glass。
- **回执**（动作 `ActionReceipt`、打赏 `TipReceipt`，同族）：自己这一侧的描边卡，
  不是实底气泡 —— 实底留给说出口的话。三态由尾部一枚 18px 圆封（`ReceiptState`）表达：发送中 = inset 环 +
  旋转 `LoaderCircle`、ink-muted；接受 = `success` 实底 + 白 `Check`（stroke 3）；拒绝 =
  `refuse` 实底 + 白 `X`，整卡翻 refuse tint（`bg-refuse-tint border-refuse-line`）、前导图标
  `text-refuse-ink`、文字 ink-muted 加删除线（打赏划的是数额，紫 ⬡ 保持）。
  「接受了 / 拒绝了」不再出字，状态只进 `sr-only`。
  发送中只在本机这一回合在飞时画；没有 `response` 又不在飞的行不画封（失败轮、旧历史）。
  `refuse` 的四个 token（`refuse` / `refuse-ink` / `refuse-tint` / `refuse-line`）住在 `tailwind.css`，
  调用点不写 `dark:`。
- **生活抉择的答复**（`LifeChoiceReceipt`）不是回执卡：她提问那一行之后居中一行 12px 半粗 ink-muted，
  两侧发丝线 `bg-ink/10`（日期分隔同配方），图标 + 一句完整的话（「你答应了{name}的求婚」）。
  它记的是线程里发生过的一件事，不占你这侧；只画答应 / 没答应 / 过时未答，简洁模式照常显示。
- **CallOverlay**：现为全站唯一体系外表面（sky/indigo 渐变），迁入本 token 体系
  （aurora ground + glass 控件），白天黎明、夜晚极光。通话台的头像 halo（brand 颜料
  30–40% + blur）是**声明在案的舞台光例外** —— 它是通话页的页面级光源，不受 §Crisp
  禁彩影条款约束。
- **头像环的辉光**同属声明在案的例外：环 3px 实心 + 一层自身颜料的模糊副本（`filter: blur(3px)`
  ≈ 3px 外溢）。§Crisp 禁的是把品牌色写进 `box-shadow` 当 halo 用；用 `filter` 把面**自己的光**
  晕开不在此列。**适用范围只有头像槽的两个环**（双色环 / 等待环），不外扩。
  双色环的 filter 必须写在**壳**上：同一元素上 filter 先于 mask 生效，写在环本体上会被它
  自己的 mask 重新切齐，一点都溢不出去。

## 6. 排版声音

- **每页恰好一处身份元素**：
  - 内容页（广场、我的角色、账户独立页等）：衬线 display 大标题（`font-serif`，
    landing 同款 Marcellus + Noto Serif 区域链），副行用 Inter/系统 sans。
  - 工具页（探索音色、相簿等浏览器型页面）：分段控制（带活计数）承担身份，免衬线标题。
  - 读档页（`/account/memory`）：卡内的衬线首行，见 §22。
- 正文/控件一律 sans（现 `--font-sans` 不变）；CJK 走现有 :lang() 衬线链，
  zh-Hant bold 规则（tailwind.css 既有注释）不变。**具名例外：`updates/*`** 的条目标题与正文小节标题 h3
  也用衬线（身份元素仍是那一处 h1；`GRID.md` §3、`FONTS.md` §3）。
- 层级靠字重与字号（`FONTS.md`），不靠颜色堆砌；muted 只有一档。
- 新子页的抬头受 §18 约束：不配说明行 / 副标行。

## 7. 控件语言

- **主 CTA 恒定**：实底粉 `bg-brand-primary`，双主题同色。
- **实底品牌色上的墨只有一个 token：`text-on-brand`**（`#faf9fd`，双主题不变）。
  按钮两个主题是同一块粉，字就必须是同一色奶白——`text-bg-soft` 是**地**的 token，
  夜里翻成 `#0b1020`，粉底上立刻成了黑字；`text-white` 是另一种白，同一颗按钮两处两种墨。
  都不准。玻璃护栏测试钉两件事：token 在 tailwind.css 里只声明一次；`.vue` 模板
  `class` 属性与 `@apply` 里 `bg-brand-primary` 不得配 `text-ink` / `text-bg-soft` / `text-white`。
  **`<script>` 里拼的字符串（cva、常量、`.ts` 配方）扫描器看不到**，那些靠 review。
- **CTA 三态语义**（探索音色确立，全站通用）：
  正向未完成「＋加入」= 粉 tint 描边 → 完成态「✓已加入」= 实底粉 →
  反向「移除」= 静默描边（`border-ink/12 text-ink-muted` 级）。
  一屏出现多个 CTA 时，tint 起步，实底只给完成态/唯一主动作。
- 爱心 `♥` 作 likes 计数，以及相簿「只看喜欢」的筛选开关（空心；按下 = 填实 + 粉 tint，`aria-pressed`）；不作收藏开关。
- 购买类 CTA 用 `brand-accent`（紫）；官方徽章 `brand-secondary`（azure）；NSFW 标记走 `danger` 实底白字。
- 输入/搜索/滤镜胶囊：静默 inset 表面（`bg-inset` 级），选中态粉 tint —— 全站一套。
- **面上静态标记的唯一实现是 `AppBadge`**（tone：`success` / `neutral` / `quiet` / `brand` / `accent`；
  `success` = 充值按钮那块绿 `bg-success-tint text-success-ink`，双主题同一套 class，与 `brand` 同款做法）。
  标记 = 不可点、只说明「这是什么 / 什么状态」：卡片标签、親密度、未擁有、預設音色、区段名。
  要新色调就加 tone，要新几何就改组件 —— 它关掉了 `class` / `style` 透传，调用点写 class
  不会生效（它的测试对每个 tone 做 class 全集比较）。
  **不归它管**：图上覆盖的标记（要实底与更小 footprint）、关系档位（渐变装饰）、
  增减条（颜色随数值走）、账户总览头像卡的档位缎带（`TierRibbon`：贴卡顶垂下的燕尾带，只载皇冠；
  Premium `brand-accent`、Alpha `brand-primary`，Free 不画）、以及一切可交互胶囊 —— 那些是控件，走本节其余条款。
- **未读计数角标的唯一实现是 `UnreadBadge`**（`bg-unread`，见 §4）。宿主：聊天列表行、
  分段控制的项（标签后，`sm`）、桌面 sidebar 与手机抽屉（「聊天」那一项与其下的最近对话行；
  sidebar 展开＝行尾，收合成图标栏＝图标或头像右上角；抽屉＝行尾）。
  **有名字可读的行放行尾，只有头像的放头像右上角** —— 判据是这一行还有没有别的东西可以跟着，
  不是宿主是谁。叠在头像上的那一档描一圈 `ring-bg-soft` 跟照片脱开。
  数到 99 照实渲染，再多一律 `99+`（三位数会把行的右列撑开）。
- **件数角标的唯一实现是 `CountBadge`**：购物车这类「有几件」的计数，`bg-brand-primary` + `text-on-brand`、
  最小 18×18、10px、700、tabular。两种位置：压在图标键的右上角（手机顶栏的动作键、聊天里商店弹层的头行），
  或排在文字键的行尾（`/shop` 页头的购物车键）。件数是购物车的行数，零件不画。件数变多时缩放一次
  （`count-bump`，250ms，只在 `prefers-reduced-motion: no-preference`），刚出现与变少时不动。
  未读不用它，那是 `UnreadBadge`。
- 发送钮保留粉→azure 渐变（landing 血统的唯一渐变控件）。
- **同一控件位的各状态等宽**：切状态只换字面与配色，不换宽度。「加入 / 已加入」、
  「连结 / 已连结 / 解绑」、「购买 / 已拥有」都是同一个位。做法是让**位自己撑宽**，
  不是量出一个数字焊死：会出现的字面全部无条件渲染、叠进同一个 1×1 网格格位
  （`grid place-items-center` + 每个字面 `col-start-1 row-start-1`），换态只切
  `visibility`（`invisible`）——**不用 `display:none`**：隐掉的一态如果不占格位，
  按钮就会在状态切换的那一刻改宽（`min-width` 常数踩不住这个——Link → Redirecting…、
  Connected → Unlink、th「ผูกแล้ว」→「ยกเลิกการผูก」都会跳）。`min-width` 只当
  **下限**，防的是 CJK 那种极短字面缩成一小颗，不是拿它当定宽手段。
  **只对齐同语言，不跨语言对齐**：各语言字长本来就不同，钉死会让短语言留一片空。
  **会变位数的读数不进这种按钮**：价格放在卡片上（plaza 卡左下角，与按钮同一条线），
  按钮只留动作字面——字面每张卡都一样，等宽才能在整张网格上成立，而不只在一张卡里。
- **按钮里的短标签加字距**（CJK 最吃紧，但规则不按语言分支）：
  `letter-spacing: .1em` 配同值补正 —— CJK 两三个字挤在一颗按钮里立不住；
  拉丁文短词（Link、Redirecting… 这类）加了同样无害，不必单独分支。而
  `letter-spacing` 会在末字后面也留一份，要用同值补正把偏左的半格拿回来：
  块内用 `text-indent`，**flex 容器内（按钮是
  `inline-flex`）`text-indent` 不生效**，标签包一层 span 用 `-me-[0.1em]`。
  **只给按钮与分段控制里的短标签**，标题与正文不加
  （§11.4：那套套在 CJK 标题上只会散）。
- **跳转定位提示**（从竖滑「对话」或引用嵌条跳到某条消息）= 目标气泡外一圈 2.5px 品牌粉
  描边亮两下后淡出（`msg-flash`）；是描边不是阴影，不许改成彩色 glow。
- **选单按最长的文案、最多的条数出稿。** 动作、一起、商店这类一屏排很多项的选单，出稿时把全部条目摆上，
  文案取各语言里最长的那一份。项多到挤就分组、分页或改成列表，不靠缩字号、压间距塞进去。
  每一项都重复的前缀提到组名或页标题上，条目只留不同的那部分。

## 17. 设置子页：分区标题在卡外

`/account/**` 的子页由若干「分区」纵向排列，分区之间 `gap-5`。

- **一个分区 = 卡外标题行 + 可选说明 + 一张 GlassCard。** 标题给这块内容起名，坐在地上，不进卡；卡的第一行就是内容本身。
- **标题行必带图标**：`header.flex.items-center.gap-2` = 16px lucide 图标（`text-brand-secondary`，品牌色只进 icon，§0 第 5 条）+ 标题（`uppercase tracking-wider text-ink-muted`，字重走读档 500）。
  标题 `text-xs`，标题行 `px-1`，标题行到卡 `gap-2`。
- **说明（可选）**：标题下一行 `text-xs text-ink-muted`，同样在卡外，同样 `px-1`。
- 卡内再分段的小标题不受本条约束，留在卡内。
- review 判据：卡片的第一行是不是这块内容的名字？是 → 挪到卡外，补图标。

## 19. Aero：用户端的材质

用户端不用 Liquid Glass。一个「面」= **一块平板 + 一条 1px 线 + 一道顶光**，与 EtherFun Lab 官网的设计规范
同一套词汇；不是描边盒，也不是靠折射说话的玻璃。地（`aurora-ground`）、token 三色、字重四档（`FONTS.md` §1）、
间距（§15）、对齐（§16）全部不动，换的只是面与控件的做法。

### 19.1 一线一光

- **线**：`--aero-line`，白天白 70%、夜晚桃 16%，1px，就这一条。没有 inset 边、没有第二层 border。
  这条线是材质的一部分，不是用来表层级的描边 —— §2「层级不靠边框」与 §14.6「每张卡都描边仍然禁止」
  禁的是后者，在乙部照旧生效。
- **光**：`--aero-sheen`，从顶边往下、到 42% 高度消失（白天白 60% → 0，夜晚 11% → 0）。
  没有斜 wash、没有下缘回弹、没有顶光之外的第二层高光。
- **影**：只用中性 `--shadow-aero`，悬停 `--shadow-aero-hover`（更深更远，仍中性）。**禁彩色 glow**，
  §2 Crisp 那条原样生效；§5 在案的头像 halo / 头像环辉光仍是具名例外，不外扩。
- 双主题靠 token 翻转，不许用条件 class 分白天夜晚。

### 19.2 层与交通

名字不改，身体是 Aero：`glass-card` / `glass-panel` / `glass-overlay` 在 `html.landing` 之外画的就是本章
的面。本仓 landing 没有 Liquid 面（§14.5）：`html.landing` 下没有任何 `glass-*` 覆盖，
landing 的 header 写的是裸 class（§9.1）。

| 层 | utility | 是什么 | blur |
|---|---|---|---|
| A0 幕 | `glass-scrim` 不变 | 幕不是面，不适用一线一光 | 8 |
| A1 壳 | `glass-panel` | 侧栏、顶栏、plaza / voices 工具头、友谊商店的贴底底栏 | 22（壳有交通，§14.2 ②） |
| A1 壳（无盒） | `glass-band` 不变 | 聊天顶带：渐进 blur 的带，无底无线无光 | 渐进 |
| A2 卡 | `glass-card` | PersonaTile 系、VoiceLibraryCard、友谊商店商品卡 / 订单卡、AI 侧气泡、身份卡、登录 / onboarding 卡 | 无 |
| A3 选单 | `glass-menu` | 功能选单：下拉、popover、选项 sheet、Select / Combobox 列表 | 28 |
| A3 浮层 | `glass-overlay` | 子页：modal 与它的 sheet（账户、角色编辑器、打赏、视频生成……） | 28 |
| A3 浮件 | `glass-float` | 浮在交通上的小件：聊天输入框、气泡操作条、浮标 | 28 |

- 面是同一个 token `--aero-fill`：白天白 70%、夜晚桃色暖面 `rgba(255,196,160,.09)`。A3 在面底下多垫一层
  底：浮层与浮件用 `--aero-body`（白天白 53%、夜晚地色深蓝 `rgba(14,20,40,.72)`），浮在内容上的东西才压得住
  底下的字；选单用更薄的 `--aero-body-menu`（白天白 33%、夜晚 `rgba(14,20,40,.55)`）—— 选单是一下就关的
  工具，页面要从它底下透出来。除底之外选单与浮层的面、线、光、blur、影、圆角完全相同。
  A1 blur 22 · sat 180、无阴影（底边 hairline 按 §14.6 跟着滚动出现）；A2 无 blur、`--shadow-aero`；
  A3 选单 / 浮层 blur 28 · sat 180、双层深浮影；A3 浮件同料、`--shadow-aero`、圆角跟宿主。底、面、线、光、影七个 token
  （`--aero-body` / `--aero-body-menu` / `--aero-fill` / `--aero-line` / `--aero-sheen` / `--shadow-aero` / `--shadow-aero-hover`）
  以本仓 `app/assets/css/tailwind.css` 为源。
- **`glass-menu` 上的选单项文字走 700**（§14.6 玻璃上加一档，底档是 `FONTS.md` §1 的点档）；副行与状态保持原档。
- **浮在交通上的面一律用 A3 的料**（§14.2 ②）：聊天输入框、它的选单、气泡操作条、浮标。「A2 无 blur」只管不浮在交通上的卡。
- **友谊商店商品卡的图铺到卡边**：图区是卡顶一整块方形的 inset 底，自己没有边与圆角，由卡的圆角裁；
  字在图下的内距里。背包的卡同款。
- 谁在哪一层仍按 §5。裸 class 写的面（`bg-glass-card` + `border-glass-border`，如 AI 气泡壳）只拿到
  fill 与线、没有顶光 —— 要顶光就换成 utility。
- §14.6 五条（玻璃不叠玻璃与 Teleport / pointer-events 两个陷阱、半透明面上字加一档、
  分割线跟着滚动出现、弹层 materialize、三个 media query 地板）对 Aero 面同样生效。

### 19.3 控件

- 按钮、胶囊、分段控制 = 同一个面做小：底 + 线 + 顶光。主 CTA 实底粉 + 顶光，字仍是 `text-on-brand`（§7）。
- 选中态 = 粉 tint 底 + 线；焦点 = 2px ring，不发光。
- 输入 / 搜索 / 滤镜胶囊仍是 inset 面（`surface-inset`），不给顶光。
- 图标：lucide 线条，裸的，不做 chip。
- 档位限定的选项胶囊有两种记号，不同时出现：**上锁**（这个档位用不了，但画出来）= 虚线框 + 图标换锁头，字不变；
  **皇冠**（这个档位能用、Free 用不了）= 字后一颗 12px 的皇冠，`text-pink-tint-ink`（`PremiumCrown`）。
- 按钮 / 胶囊 / 分段控制的顶光要改组件，CSS-only 那一轮不含，另开 PR。

### 19.4 圆角与动效

- 圆角不改档：卡 `rounded-3xl`、胶囊 full、气泡与头像现状。
- 悬停 `-translate-y-0.75` + 阴影加深，250ms；`prefers-reduced-motion` 只变阴影不位移。
- 不做进场显形：那是展示页的动作，工具页的列表项与卡直接在位。弹层仍走 §14.6 的 materialize。

### 19.5 甲部条款在乙部的效力

- §0 第 7 条、§2「Glass」支柱、§3「薄／廉价」行、§14.1 / 14.3 / 14.4 / 14.5
  （Liquid 四件、G0–G3 数值）：乙部不适用，由本章替代；§3 那一行在乙部读作「每个面配一线一光」。
- §14.2 ②（交通判据）与 §14.6 五条：继续生效。
- §4 的 `glass-*` 行：乙部退役。

### 19.6 review 判据

1. 面上出现 `glass-rim` / `glass-ember` / inset 边 / 斜 wash / 下缘回弹，或顶光之外的第二层高光 → 红。
2. 彩色阴影、第二层 border → 红。
3. A2 卡带 `backdrop-filter` → 红；浮在交通上的面用 `glass-card` 写 → 红；A1 / A3 没有交通也带 blur → 红。
4. 用条件 class 分白天夜晚的面值 → 红。
5. landing 卡的配方（薄桃色面、橙红回弹）进乙部 → 红。
6. 功能选单（下拉 / popover / 选项 sheet / Select / Combobox）写在 `glass-overlay` 上 → 红；那是 `glass-menu` 的位置。
7. 手写的 `bg-glass-modal` / 裸 `backdrop-blur-*` 面 → 红；面只从 `glass-*` utility 拿。
   既有的裸 blur 存量由玻璃护栏测试的棘轮计数守着，只许降。

### 19.7 落地

一次 CSS 改完，不动 `.vue`。
够不到的：裸 class 写的面只有 fill 与线、没有顶光（§19.2）；控件顶光见 §19.3。
源码里的 `backdrop-filter` 只写不带前缀的那行：生产构建会把「无前缀 + `-webkit-`」一对压成只剩 `-webkit-`，
Chromium 读不到；前缀交给构建补，护栏在玻璃护栏测试里。

## 20. 简洁模式：办公场景的第四档

主题偏好的第四档（`eros-app-theme = plain`），只有日间。给的是「在办公环境打开 eros3.ai 不显眼」：
一块白地、面靠一条发丝线立住、AI 气泡灰实底、品牌粉换成 iMessage 蓝；aurora、顶光、阴影归零，
只有 overlay / menu 留一层单色浮影。只落在 `'app'` 认领的页面（AppShell、app 与 plaza 两个 layout、
login / signup）；`/updates/*` 读到 `plain` 按日间走；landing、legal、panel 不受影响。

- **token 块是唯一权威**：`tailwind.css` 的 `.theme-plain`，紧随 `.theme-dark` 之后；每个 tier / aero token
  恰好声明三次（白天 / 夜间 / 简洁），玻璃护栏测试钉住。`--color-on-brand` 不翻（只声明一次）；
  红 / 绿 / 琥珀三族不翻（系统惯例，不是品牌）。
- **心动色从 `--color-brand-primary` 派生**（白天 / 夜间粉、简洁蓝）：LinePill 五档阶梯与 AffinityRing
  右半环在使用处 `color-mix()` 出各档浓度，不写粉的字面量。
- 圆角、字重、字号、间距全部不动。
- **聊天页的关系读数不出**：顶带的档位药丸、两枚线符号、状态行（需要 / 身体效果），以及每轮回复下的
  增减条（亲密度、跨档、需求、身体状态）整块 `plain:hidden`。头像双色环、角标、事件贴边条、详情卡照旧 ——
  收的是版面上一眼能认出「恋爱」的字与数，不是能力。走 CSS 变体不走 `isPlain` 判断：强制日间的 /demo
  壳没有 `.theme-plain`，照常显示。角色名的关系墨（§4）在 `.theme-plain` 里等于 `ink`，名字回墨色，
  不用 `plain:` 变体。

- **事件贴边条的色调**：离线中 → 中性底；高亲密种类（`HIGH_INTIMACY_KINDS`）→ `heat-tint` 渐变底、紫墨图标；
  背景（body / trip）→ azure 墨；其余插曲 → 粉 tint。同一条里只要有一段离线就整条中性底；没有离线、有高亲密段时整条渐变。
  简洁档的 `heat-tint` 是蓝到靛紫，不出品牌粉。
- **字标 Eros³ 的「3」** 读 `--color-wordmark-sup`：白天 / 夜间品牌粉，简洁档品牌紫 `#8b5cf6`。

### 20.1 review 判据

1. 简洁模式下任何地方残留品牌粉（按钮、选中态、亲密度环、心动药丸）→ 红。
2. 主题差异用条件 class 或 `plain:` 变体表达，而 token 本来够得到 → 红。`plain:` 只收硬编码 class
   （如 AI 气泡壳的 `border-ink/10`）。
3. 给简洁模式加夜间档 → 红。

## 22. 读档页：衬线首行 + 折叠分组

适用「把系统记下的东西如实摆给用户看」的只读页，现役是 `/account/memory`（`AccountMemoryView`）。
分区、标题行、卡的做法照 §17；本章只写它多出来的三样。

- **身份元素在卡里**：画像卡的首行（一句概括，如职业与 MBTI）用衬线 display 字，是这一页唯一的大字。
  页名仍由导航承载（§18），页内不再有标题；首行没有内容时不补别的大字。
- **字段是对齐的两列**：字段名一列（muted）、值一列，行间一条 hairline。多值字段画成 inset 小胶囊，
  单值字段是一句话。不用「字段名＋空格＋值」拼成一行。
- **分组是一张卡里的折叠行**：一组一行，组名（点 600）、条数（tabular、muted）、箭头，原生 `details`。
  - 组按条数从多到少排，顺序本身就是信息；组不配图标。
  - 展开的条目与组名同一条左线（§16.2）；条目是正文一行加附注一行，附注 muted，状态标记用 inset 小胶囊。
  - 只读：条目不可点，没有悬停位移，没有行内操作。
  - 一组先列前 20 条，其余由组尾一行「展开另外 N 条」逐批放出。
  - 动效只有点开时箭头转向（`prefers-reduced-motion` 下不转），没有进场。
- **空态带去向**：一句标题、一句说明、一个主按钮。

### 22.1 review 判据

1. 页内出现第二处大字，或首行之外又用了衬线 → 红。
2. 折叠行配了图标、彩色条或进度条 → 红；信息已经在顺序与条数里。
3. 条目有悬停位移或看起来可点 → 红。
4. 每组各占一张卡（回到 §17 的摊开写法）→ 红；条目多的用户会得到一页滚不完的卡。

## 23. 助理页：对话 + 常驻卡片

适用「一边和助理对话、一边把结果长成一张卡」的页面，现役是 `/encounter`。

- **分栏**：`lg` 起卡片常驻右侧，宽 380，`glass-card`；`lg` 以下卡片收成对话顶部的一条（`glass-float`），
  点开是 `AppGlassModal`。
- **身份元素由导航承担**（桌面侧栏当前项、手机顶行标题）：页内不设衬线标题，不设分段控制（改写 §0.4）。
- **输入区**是一排 chip 在上、一个胶囊在下，整块浮在对话上：
  - chip 高 28、12px、点档字重、`glass-float`。
  - 胶囊圆角 24、`glass-float`。
  - 发送键是 32 的圆，粉到 azure 渐变。
- **chip 只放「这一轮怎么发」的选择**（模型、参考图）；选单向上开，`glass-menu`。
- **卡片上的 CTA**：生成角色图是粉 tint，创建角色是实底粉（本页唯一），已有图之后的再画一张是静默描边；两键等宽。
- **角色图排**：卡片的角色图下面一排缩略图，画过的每一张都在。44 见方、圆角 10、间距 8，横向可滚；
  当前那张带 2px 粉色外圈（`outline`，偏移 1）；在画的那张排在最后，是一个带 spinner 的 `surface-inset` 空位。
  每张是一个带 `aria-pressed` 的按钮。
- **思考小窗**：助理想的时候，对话里一块内嵌面（`surface-inset` + hairline、圆角 16、宽 420 封顶于气泡上限）。
  头一行是 spinner、状态词与秒数（12px、点档字重、`ink`）；下面固定三行高（14px / 1.5、`ink-muted`），
  文字贴底往上滚，顶部渐隐。回话开始后收成一颗 28 高的小键（`surface-inset` + hairline、12px），
  在回话气泡上方；点开在原位展开全文。小窗不进读屏树，状态由常驻的播报区念。
- **对话里的图**：每张角色图是助理一侧的一格，176 见方、圆角 16。在画的时候是聊天页的生成药丸
  （助理气泡 + azure spinner + 斜体弱字）；卡片的图位同时叠一枚小标（12px、`bg-soft` 78% 的药丸）。
- **建成后这一页只读**：输入区换成一条提示与「新的奇遇」，卡片上只剩「开始聊天」。

---

# 丙 · 管理后台 / 商家后台

适用：`/panel/**`、`/merchants/**`。两者共用同一套组件（`PanelCard` / `PanelTable` / `PanelBadge` …）与同一条规范。

## 11. 后台规范

适用 `/panel/**` 与 `/merchants/**`；商家后台沿用同一套组件与规则，只是没有侧栏。
后台是**密度优先的工具**，不是内容页。它主动放弃三支柱里的两根，换来的是可读性与
零 iOS26 出血 —— 这是取舍，不是偷懒。

### 11.1 表面

- **不用 aurora、不用 glass**。表面只有一种：实心卡面
  `rounded-2xl bg-panel-card border border-ink/10`（`PanelCard`）。`panel-card` 白天 `#ffffff`，
  夜里 `#131a31`，地是 `bg-soft`（夜里 `#0b1020`）—— 与 app 同一片夜。modal、筛选 sheet、侧栏、
  顶栏、输入框的底同样走 `bg-panel-card`，**不写 `bg-white`**（夜里就是一块白板；
  夜间护栏测试扫 `/panel` 的组件、页面与 layout）。
- **主题**：`/panel/**` 跟后台自己的设备偏好走（设置页，`eros-panel-theme`：白天 / 黑夜 / 跟随系统，
  默认白天），与聊天端的主题互不相干；首屏由 layout 注入的内联脚本定，不白闪。
  `/merchants/**` 只有白天（认领 `'light'`）。
- 品牌粉做「选中 / 徽章」底时（`PanelBadge` 的 `brand`、侧栏当前项），夜里加
  `dark:bg-pink-tint dark:text-pink-tint-ink`：品牌粉 10% 叠在夜卡上发灰。
- `/panel/**` 页壳一层：`PanelPage` 给 `max-w-6xl mx-auto space-y-6`；不画标题行，
  `#actions` 有内容时出一行靠右的功能区，否则内容从第一行开始。页面内容铺满页壳，
  页内不再自设 `max-w-*` 限宽。
- **padding 唯一来源是后台 layout 的 `<main>`（`p-4 sm:p-6 lg:px-8 lg:py-4`）**。
  页面与 `PanelPage` 都不写 padding（`PanelPage` 的测试有护栏）。桌面上内距是 16px，
  与侧栏 header `h-16` 内的字标同一条起始线。
- **`/panel/**` 的计数（范围 / 总数）只出现在表格下方那一行的左端，与翻页键同行**
  （`PanelPager` 的 `label`；不翻页的页也用它，只出左端那句）。按列可加总的数字进 tfoot
  合计行（`PanelTable` 的 `#foot`：`font-semibold`、底色同表头 `bg-ink/[0.03]`、上边线
  `border-ink/10`、`tabular-nums`）。页顶不出计数。`/merchants/**` 不受此条约束。

### 11.2 间距与密度

- 间距只用 `4 / 6 / 8` 三档，不再引入中间值。
- 表格：表头 `px-4 py-3`、单元格 `px-4 py-3`、行间 `border-t border-ink/5`。
  表头 `whitespace-nowrap`（折行会让行高跳）。
- 数字列一律 `tabular-nums`。
- 设置类页面是一张设置清单：一张卡，一行一项，行间 `border-t border-ink/5`。桌面每行两栏，
  左 280px 放标签与说明，右边放控件，控件起点对齐在同一条竖线上；手机端放不下一行的控件（外观缩略图）在标签下方；下拉与开关仍在标签右侧。

### 11.3 色彩

- 色彩只出现在**状态**（在架/下架、成功/失败、未使用/已兑换）和**主操作**上。
- 状态色与品牌色分开：成功走 §4 的 `success` 一族（`success-tint` 底 + `success-ink` 字，
  实底与状态点 `success`）、失败 / 危险走 §4 的 `danger` 一族（`danger-tint` 底 + `danger-ink` 字，
  实底与状态点 `danger`）、中性 `ink/5`。
- **状态徽章的唯一实现是 `PanelBadge`**（tone：`neutral` / `brand` / `success` /
  `danger`）。页面不再手写药丸 —— 收敛前三页有三种字重、两种 display，新增一页就
  多一种配方。要新色调就**加 tone**，要新几何就**改组件**。
  这条不靠自觉：`PanelBadge` 关掉了 `class` / `style` 的属性透传（其余属性照传，
  `data-test` 等选择器不受影响），调用点写 class 不会生效；它的测试
  对每个 tone 做 class **全集**比较，多一种字重或几何就红。要外部间距请在外面
  包一层，不要往徽章上挂。
- **图表柱色不用 `brand-primary`**：调色板验证器实测 `#ff64ad` 在白卡上只有
  2.66:1、`#1f9fce` 2.96:1，均低于 3:1 —— 那两个是为实底按钮配白字调的。
  图表柱色走 `--color-chart-*`（对比度、CVD 分离、正常视觉分离全过），落在 `tailwind.css`，
  用 `bg-chart-*` 消费。每个都有夜档，对夜卡 `#131a31` 验过（消息四段 `--pairs all`，注册单独）：

  | Token | ☀️ 白天 | 🌌 夜晚 |
  |---|---|---|
  | `chart-message` | `#1a7fa5` | `#2a92c2` |
  | `chart-image-out` | `#c04a1e` | `#e0566e` |
  | `chart-image-in` | `#8b5cf6` | `#9b7cf2` |
  | `chart-video` | `#b38f00` | `#a39000` |
  | `chart-signup` | `#d0367f` | `#e0518e` |

  发图夜里从橙红换成玫红：夜卡上橙红与视频的金在 deutan 下并成一色。
  匿名段的斜线（`panel-hatch`）用卡面色，跟着主题走。
  柱色 class 必须写成完整字面量 —— Tailwind v4 只做静态扫描，`bg-chart-${tone}`
  运行时产出的字符串一样、渲染断言全盲，漏产的是 CSS（柱状图组件的测试
  有一条扫源码的护栏）。

### 11.4 排版

- **CJK 标题不做 `text-transform: uppercase` + `letter-spacing`**。那套是给拉丁
  字母的，套在中文上只会变松散难读。小标签（全英文/短码）才可用字距。
- `/panel/**` 全部是 sans：页内没有页标题（§11.5 / §18），也就没有 serif 的落点；
  子页不画页内抬头，不配说明行 / 计数行。
- `/merchants/**` 没有侧栏与 crumb，页标题照旧：`font-serif text-[1.75rem] leading-tight
  font-bold`，与 `/plaza` 同配方；其余文字仍是 sans，serif 只用在页标题这一处。

### 11.5 手机端

- 表格页手机端默认**不做卡片版**，靠 `overflow-x-auto` 横滚。以下几页手机端另排，桌面仍是表格：
  - 聊天图片：单列卡（几何对齐 `VoiceLibraryCard`：`p-3` / `gap-3` / `rounded-2xl` / 54×54 缩略图）。
  - 商家管理：一家一张卡。抬头是名称、账号与状态徽章，其下是余额（大字，下一行折人民币）、
    折扣率 / 汇率 / 已取出 / 已核销两列、库存小签，卡底一行操作（充值、定价、更多）。
    合计在列表下方那一行。
  - 后台权限：账号一人两行（邮箱一行，角色徽章与操作一行）；权限表按页面分块，三种角色各一行。
  - `/panel/debug/video`、`/panel/debug/image` 的记录表：单列行（缩略图 · 摘要 · 状态与时间 ·
    操作键）。对比板页（`/[id]`）的源图条是第一行，靠左。
- **手机端子页的功能区一律进顶栏右侧**，正文里不出手机版功能行。顶栏键位：汉堡在最左，
  其后 crumb，右侧只放四类键，从左到右顺序固定：
  1. **搜索**：放大镜，点开搜索层。
  2. **筛选器**：`SlidersHorizontal`。页内的分段 tab、状态 / 类型筛选都归这一类。只有一组
     选项时点开下拉选单（点一项即生效并收起），多组时点开底部 sheet。选了非默认值，键上带粉点。
  3. **功能键**：页面级操作（开关、生成、导出……），一个操作一枚图标键直接放，**不收进选单**。
     开关键打开时带粉点。
  4. **新建**：`Plus`，永远在最右。

  四类之外不进顶栏：行内操作（表格行的编辑、撤销）和表单里的提交留在原处。键一律 `p-2` 圆形
  图标键、20px 图标，`aria-label` 由注册时给的 i18n key 提供。右侧最多四枚，再多 crumb 就挤不下，
  说明这页该拆。桌面不受这一条影响，功能区仍在 `PanelPage` 的 `#actions` 一行。
- 注册走 `usePanelToolbar`（槽位 `search` / `filter` / `actions` / `create`），后台 layout 只消费。注册只在客户端生效——注册对象里带着
  活闭包，SSR payload 序列不出函数，装进 `useState` 会在服务端渲染时炸；这个只客户端的守卫钉在
  composable 里，调用点不需要也不应该再判断。
- 手机顶栏不放字标：汉堡 + 路径 crumb；字标在抽屉侧栏的抬头里。
- **`/panel/**` 不画页内标题**。页名由桌面侧栏当前项与后台 layout 手机顶栏的路径
  crumb「管理后台 / <页名>」（按后台导航表查当前路由）承载。那条 crumb 是 `<span>` 不是
  heading，所以 `PanelPage` 全断点出一个 `sr-only` 的 `<h1>`，任一断点下都恰好一个 `<h1>`。
  `/merchants/**` 没有这两处导航，页标题按 §11.4 自己出。
- **子页**（从列表点进去的编辑 / 新建页）手机端不画页内「‹」返回键：crumb 换成
  「<父页名> / <子页名>」，父页名可点回父页。桌面没有 crumb，页内返回链接照旧。
  子页在 `definePageMeta` 里给 `panelSubCrumb(route)`：路由 meta 在 layout 渲染前就在，
  服务端那一帧就是对的。`/panel/debug/**` 的对比板页维持现状。

### 11.6 iOS 26：底部网址列的真像素透出

**这是硬约束，不是笔记。** §10 已写明机制：真像素合成只在**实际滚动**时发生。
`/panel` 拿到底部胶囊透出，是因为它是**纯 flow 页**（`min-h-dvh`，document 在滚），
与配色无关。对照组 `/chat`：`AppShell` 默认 `h-dvh + overflow-hidden` + 内滚
`<main>`，document 根本不滚 → 胶囊里永远只有平色（§10 末「App 壳例外」）。

`/panel` 比**配方 A** 还省的地方：配方 A 那三步（`overflow-clip` 裁 aurora 的 16px
逃逸、chrome `sticky top-0`、`aurora-ground` 放壳根）**全是为了让渐变在 flow 下不出
边界**付的。`/panel` 没有 aurora，一步都不做也拿到了透出。

> 所以：**后台页面手机端必须保持 document 滚**。不得为了 sticky 表头或固定底部
> 分页条把后台 layout 改成 `h-dvh + overflow-hidden` 内滚 —— 那一改，
> 底部透出立刻消失。chrome 要固定只能 `sticky`，**不能 `fixed`**。
> （状态栏色差是在案接受的妥协，见 §10 末。）
>
> 同样禁止：只把壳根从 `min-h-dvh` 换成 `h-dvh`，哪怕不显式加
> `overflow-hidden`。`<main>` 本来就带着 `flex-1 min-h-0 overflow-y-auto`
> （后台 layout 的 `<main>`）——根一旦定高（`h-dvh`），flex 布局会把溢出内容
> 推给这个内层容器当滚动条，document 照样不再滚，效果和显式加
> `overflow-hidden` 完全一样。

---

# 丁 · Landing Page

## 9. Landing Page 规范

### 9.1 阅读顺序与分工

改 landing 先读甲部（token §4、Liquid Glass §14、验证 §8 / §10）与 `FONTS.md`（字重与字号），再读
EtherFun Lab 官网的设计规范（landing 语言：卡、字、版、地），最后读本章（eros3.ai 自己的产品决议）。
越往后越具体，冲突以后者为准；token 两仓共用，谁都不改写；玻璃面的配方各仓自管。
官网的设计规范只管「若用卡，卡长什么样」；要不要用卡、hero 怎么冻结、地是什么，由本章定。

### 9.2 地：一个主题一个平面值

- landing 的地不是配色，是照片：`landing-ground`（☀️ `#fee9ec` / 🌌 `#08163b`）= 该主题 wide 图
  底角的实测色，平面铺满。壳根 `bg-landing-ground`，`html.landing, body.landing` 同色
  （§10 配方 A，iOS 26 chrome 从 body 取色）。
- 不吃 `aurora-ground`，不叠 wash、veil、渐层。hero 背景只有一层：没有 glow 球、bloom、spill ——
  地与图同色，没有东西要「融」。
- token 是权威，素材向它对齐；换素材先取样底角，再决定要不要改 token。

### 9.3 Hero：版式冻结

- hero 区（正文与背景两个组件）的栅格、字号、每个元素的 X/Y、section 高度一像素不动：
  背景是铺满 section 的 cover 图，section 一矮就重裁；手机端的高留白是刻意把 CTA 推离人物。
  改「画什么」可以，改「画在哪」不行。
- 固定高度槽吸收跨 locale 的行数差：eyebrow 位 `h-6` spacer、标题 `h-40 lg:h-48`、
  副标题 `h-44 lg:h-32`。副标题 `sm:` 以下不显示，槽保留。
- 两栏栅格保留，第二格空着让美术透出；收成单栏会撑宽文字栏、重折标题。
- CTA：「前往 App」恒为粉色主钮、恒在第一格、双 auth 态不变；「试试 Demo」只给未登录，
  浅玻璃次钮。两颗同宽（2 列 grid + `w-full`，`max-w-sm`）。
- hero 标题与「感觉」标题是整页仅有的两处衬线。这是 §0 第 4 条、§3「AI感」行与 §6「每页恰好一处
  身份元素」在 landing 的具名改写：landing 两处，不多。
- 入场动效只在首屏、只播一次：标题、副标题、CTA 依次浮现（淡入加 24px 上移），写在 `tailwind.css`，
  硬刷新与站内跳转都播。首屏以下不做入场动效。

### 9.4 Hero 素材

- 一个断点两套图、按主题选：wide / portrait 两张白天，带 `-dark` 后缀的两张夜晚；夜图是同一角色、
  同一构图的夜色版，不是另一张画。
- 切换只走 `.theme-dark` + CSS `background-image`（`hero-art-day` / `hero-art-night`），不用
  `<img>` / `<picture>`：`display:none` 的 `<img>` 照样下载，`<source media>` 会把 cookie 覆写主题
  的人喂反。失去的 `fetchpriority` 由 `<link rel="preload" media=…>` 按 cookie 补回：有 cookie 只发
  该主题两张，没有才按 `prefers-color-scheme` 发四张。
- wide 两张由调色脚本从 2 倍放大的母片导出，底带 flat 38% +
  ramp 14% 压到 token；顶边不调，永远冲出页面顶。portrait 两张按原切图出货、不调色，`<sm` 由
  `hero-art-fade` mask 把上下缘融进地（调色会丢瞳孔配准，裙摆与天空同值也压不到）。
- header 带透明：`sm` 起图往上 bleed 128px 铺到 y=0、居中裁；`sm` 以下不 bleed、底锚定。
- 验收宽度 390 / 430 / 639 / 1280 / 1920 / 2560 × 双主题，量 hero 底边上下 3px 的 Δ。
- 在案接受：backdrop 盒比 section 高 128px，桌面 cover 约 +15%；`theme-color` meta 仍是 `bg-soft`
  （§8「theme-color 与 html/body 背景同步」在 landing 不做，只影响旧 iOS / Android 地址栏）。

### 9.5 主题

跟系统 `prefers-color-scheme`，不读账户主题；AppHeader 一颗切换器，覆写存 cookie（`eros_theme`）
而不是 localStorage —— landing 要 SSR 吃 SEO，cookie 服务端读得到才不闪白。cookie 与账户主题
（浏览器 localStorage `eros-app-theme`）是两个事实，不互相同步；系统浅色 + app 强制深色的用户会跨一次边界，在案接受。

`updates/*` 两页（公告、更新日志）无手动切换，顶栏不出切换器；主题按 **账户设置（`eros-app-theme` 的 light / dark，`auto` 或缺省视为没设）
→ `eros_theme` cookie → 装置** 判定（`useHtmlThemeScope('announcements')`，首屏用它自己的 prepaint 脚本）——
账户设了 light / dark 就与 app 同色，没设就与 landing 同色。只跟事实，不跟地：公告页仍站 `bg-soft`，不加 `landing` class。

### 9.6 Hero 以下：三样东西，没有卡

- 头像一线（`PersonaShowcase`）：56px `rounded-2xl`、gap 8，左对齐 hero 文字栏，`-mt-6 lg:-mt-10`
  提进 hero 底留白；scroller `-m-4 p-4` bleed 不裁阴影；没有可展示角色时整段不渲染。
- 六个能力一行（`FeatureHighlights`）：裸 icon 24 + sans 名 ≤ 700 + 副句；手机 2×3、桌面一行六；
  无面、无线，与头像之间只靠留白（手机 40 / 桌面 32）。
- 三段「感觉」（`CompanionExperience`）：衬线 h2（`text-balance` + `keep-all`）+ 开放三栏；
  裸 icon，手机横放在小标题左侧 + 顶线，桌面竖立 28px、无线。
- 中段 icon 一律 azure，三个强调位（关系、自由、渐入佳境）用品牌粉。
- 不用卡。这是 eros3.ai 的产品决议，不同步 EtherFun Lab 官网；若将来要用，卡按官网设计规范里的卡长。

### 9.7 review 判据

1. hero 任一元素的 Y 或 section 高度变了 → 红。
2. landing 出现 `aurora-ground` / wash / 第二层背景 → 红。
3. hero 素材用 `<img>` 或 `<source media>` 切主题 → 红。
4. 中段出现面（`glass-*` / `shadow-soft` / `rounded-3xl`）或髮丝线框住列表 → 红。
5. 衬线超过两处 → 红。

### 9.8 页脚落款

- 页脚字标正下方一行 `by EtherFun Lab`，整行链到 etherfun.xyz；与品牌列的简介、Powered by 共用同一条左缘，不缩进、不带 icon。
- `by`：Inter 12px、点档 600、muted；`EtherFun Lab`：`font-brand`（Unbounded 500，与 EtherFun Lab 官网字标同款）13px、字距 0.05em、ink 单色。
- 两种字号同行按 §13 对中线（`inline-flex items-center`）；字标到落款 10px，落款到简介沿用原来的间距。
