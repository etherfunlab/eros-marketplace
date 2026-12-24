# eros-marketplace

[English](README.md) | 简体中文

Eros 角色卡的参考店面：一个在 eros3.ai 之外的市场，代码任何人都可以阅读、运行和 fork。每个上架条目包含一张 [`eros-character`](https://github.com/etherfunlab/eros-engine/blob/main/docs/eros-character/eros-character-v1.1.md) 卡，即描述一个角色的 JSON 文档。店面接受格式版本 `1` 与 `1.1`。

## 状态

第一步是一份目录：访客浏览、搜索、排序上架条目，阅读角色介绍，下载免费条目的角色卡。界面有简体中文、英文与繁体中文。站点地址是 market.eros3.ai，不对外列出：每个响应都带 `X-Robots-Tag: noindex, nofollow`。

**计划中：登录与支付。** 访客将通过重定向用 eros3.ai 账号登录，市场会收到该用户的一个标识、显示名与头像。买卡时，买家将在 eros3.ai 上确认 Eros Points 的金额。随后市场的服务器从 eros3.ai 读取这笔支付，只有已支付且属于当前登录的买家时才交付角色卡。

**计划中：在 eros3.ai 打开角色卡。** 市场将带着一次性 ticket 把用户送到 eros3.ai，由 eros3.ai 的服务器用 ticket 换取角色卡。角色随后将作为自带角色（[BYOC](https://github.com/etherfunlab/eros-engine/blob/main/docs/byoc.md)）伴侣打开。

在此之前，有价格的条目只显示价格，不提供下载。

## 运行

需要 bun 1.3、Node 24.11 或更新版本，以及一个 Supabase 项目。

1. 执行 `bun install`。
2. 把 `supabase/migrations/` 里的文件应用到 Supabase 项目。它们创建 `listings` 表与公开的 `covers` 存储桶。
3. 把 `.env.example` 复制为 `.env`，填写应用需要的两个变量：
   - `NUXT_SUPABASE_URL`：项目的 URL。
   - `NUXT_SUPABASE_SECRET_KEY`：项目的 secret key。只有服务器与上架脚本使用它。
4. 发布一个样例（见下文），然后执行 `bun run dev`。

第三个变量 `OPENROUTER_API_KEY` 用于起草界面文案，应用不读取它。

| 命令 | 作用 |
|---|---|
| `bun run dev` | 启动开发服务器 |
| `bun run build` | 生产构建 |
| `bun run test` | 执行单元测试（vitest） |
| `bun run typecheck` | 对项目做类型检查 |
| `bun run lint` | 执行 eslint |
| `bun run fonts:cjk` | 重新生成中文字体 CSS，并下载字体文件 |
| `bun run publish-listing <dir>` | 把一个上架条目写入数据库 |

`public/css/cjk/` 里生成的字体 CSS 已提交，字体文件没有提交。带 `VERCEL_ENV=production` 的安装会下载字体文件。在页面里，浏览器先用访客自己的字体，再用 jsDelivr，最后用下载的文件。见 `FONTS.md` §3。

## 上架一张卡

一个上架条目是一个文件夹，里面有三个文件：

- `card.json`：角色卡。
- `listing.json`：slug、标语、介绍、标签、强调色、成人标记、以点数计的价格，以及 `publish`。
- `cover.webp`：封面图。

`bun run publish-listing <dir>` 校验两个 JSON 文件，上传封面，再写入数据行。再次执行会更新该条目。`"publish": false` 时，新条目存为草稿，已上线的条目退回草稿。

`samples/` 里有三个免费的成人条目：`aria`、`kenji` 与 `miel`。例如：`bun run publish-listing samples/aria`。

运营须知：

- 封面先于数据行上传。如果执行在两者之间失败，再执行一次即可。
- 草稿的封面是公开的。虽然条目本身不可见，`covers` 存储桶仍会在一个可预测的 URL 上提供封面，URL 以 `<slug>.webp` 结尾。
- 没有删除条目的命令。

## 设计

界面由三份中文文档约束：

- `DESIGN.md`：表面与玻璃、token 契约、对齐，以及页面的地。
- `FONTS.md`：按角色分的字重，以及字体供给。
- `GRID.md`：公开页的容器与栏。

它们是宿主应用 eros3.ai 的设计规则，整份公开，因此包含本店面没有的界面的章节。本店面在以下几处偏离这些规则，或缺少其中描述的内容：

- 使用 `md:` 与 `xl:` 断点；规则只允许 `sm:` 与 `lg:`。
- 筛选胶囊的字重是 700；规则是 600。
- 价格标签与区块标题使用大写加字距，中文也一样。
- 没有衬线、日文与韩文的字体供给。
- 文档提到的护栏测试里，这里只有字体面那一份（`app/assets/css/cjk-font-faces.test.ts`）。

## 许可

代码以及样例角色卡与条目的文字采用 [MIT 许可](LICENSE)。`samples/` 下的封面图不在 MIT 许可范围内，不得另行使用。字体文件不在仓库里。第三方致谢见 [`docs/credits.md`](docs/credits.md)。
