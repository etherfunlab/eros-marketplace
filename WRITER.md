# WRITER.md —— 每类文案由谁写，怎么调用

> 对每一类用户可见文字，决定谁起草、谁拍板、从哪里调用。文字该是什么样不在这里决定：语气、词汇、句式与对译者的约束在 `LOCALE.md`；发布说明写什么、怎么排版在 `RELEASE.md`。
> 动笔之前，在 §1 里找到这一类的写手。表里没有的类别，先问用户归谁，再加一行。
> 下文的「agent」指在本仓里工作的编码 agent；写手是表里的模型与人。

## 1. 谁写什么

| 文案 | 写手 | 拍板 | 入口 |
|---|---|---|---|
| 新功能的界面文案，源 locale | Gemini 起草候选 | agent 按 `LOCALE.md` 为每个 key 选一个 | `ui-copy-gemini` skill |
| 发布说明，源 locale | TODO:（例如 Gemini 起草，codex 润色） | 人读过草稿 | `RELEASE.md` §6 |
| 法律文本 | TODO:（例如 codex） | 人读过草稿 | §4 |
| 由某个源转换而来的 locale（例如由 zh 转出的 zh-Hant），上面各类都算 | OpenCC 香港变体，由 `zh` 转出 `zh-hant` | key 与 `zh` 一致、`{token}` 保留（`i18n/locales.test.ts`） | 把 `zh` 里新增或改过的 key 的文本交给 `opencc -c s2hk`，输出原样写入 `zh-hant` |
| 界面文案与发布说明的翻译 locale | TODO:（例如 codex 负责一组语言，另一个模型的 subagent 负责其余） | 写回校验器（`LOCALE.md` §8） | `LOCALE.md` §6 |
| 已发布界面文案的小改动，源 locale | agent | PR review | 直接编辑，遵循 `LOCALE.md` |

- 「新功能」指随一个功能、页面、对话框或组件一起新增的一批 key。在已有界面上加一两个 key，或改一个词，是小改动。
- TODO: 不走这张表的文案（例如管理员在后台写的公告）。

## 2. 基本规则

- **绝不替别的写手动笔。** 归别的写手的文案，agent 不起草、不润色、不手改一行；有异议就写进 brief 或 prompt，交回那个写手。候选或答案不合格时，在那一项停下并报告用户；绝不自己填上。
- **agent 负责喂料与把关**：写 brief 与 prompt（写手看不到的每个事实都写进去），按规格在候选里挑选，执行校验器与闸门，并把选定的文字原样写入。
- **规则只住一处。** 写手按原文读 `LOCALE.md` 与 `RELEASE.md`。要改规则，先改这两个文件，再执行；绝不在 prompt 里另写一套规则。
- **绝不为了放行输出而改校验器。**
- **按次计费**（Gemini，经 OpenRouter）：一批一次调用。执行之前，告诉用户有多少个 key、每个 key 多少个候选。只重试同一次调用的 5xx 或超时。结果不理想时，停下来给用户看；绝不改写 brief 再执行一次。
- **订阅制**（TODO: 例如 codex）：随意使用。它的额度用完时，唯一的替身是 TODO:；agent 及其 subagent 绝不顶替。

## 3. 调用写手

`<scratch>` 是会话的临时目录；`<wt>` 是当前 worktree 的根。

**Gemini**（OpenRouter；key 是 `.env` 里的 `OPENROUTER_API_KEY`）。界面文案：命令在 `ui-copy-gemini` skill 里。TODO: 其他 Gemini 任务及其命令。每次执行之前，查看 OpenRouter 是否列出了比脚本默认模型更新的 Gemini 旗舰。

**codex**（TODO: 若 §1 里 codex 什么都不写，删除这一块）

```bash
codex exec -C <wt> -s read-only -c approval_policy="never" \
  --output-last-message <scratch>/out.json - < <scratch>/prompt.md > <scratch>/codex.log 2>&1
```

prompt 从文件经 stdin 喂入；重定向 stdout，绝不用管道。一次执行可能超过十分钟，所以放在后台执行。

TODO: §1 里其他每个写手各一块：怎么调用、key 在哪里、返回什么、由什么校验。

## 4. 法律文本

新增、变更与修订的服务条款与隐私政策。TODO: 以哪种语言为准，以及版本号与生效日期在哪里。

1. **agent 写 prompt**，只放事实与落点，绝不放现成的句子：
   - 产品变了什么：收集、存储或使用哪些数据，谁能看到，用户能做什么。
   - 落点：哪个文件、哪一节哪一段，是追加到该段、重写该段，还是新增一段。
   - 语言：TODO:（例如除由某个源转换而来的 locale 之外的每个法律 locale）。以为准的语言为先，其余跟随它。
   - 约束：`LOCALE.md` §3 的称呼；每种语言的段落数与为准的语言一样多；文件已有的术语、名称与措辞。
   - 输出：一个 JSON 对象 `{ "<lang>": "<这一段的完整文本>" }`，除此之外什么都不要。
2. **执行写手**（§3）。TODO: 它是自己读当前文本（例如 codex 在只读检出里），还是由 prompt 携带。
3. **人读草稿**：TODO: 展示哪些语言。只有得到一个「是」才继续。
4. **写入。** 把每种语言的文本原样写入 TODO: 法律文件，由源派生出转换而来的 locale，并同时更新版本号与生效日期，以及固定它们的测试。
5. 发布说明为这次变更加一条，归入 `RELEASE.md` §4 的某个分类。
